import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import {
  Kafka,
  logLevel,
  type KafkaConfig as KafkaJsOptions,
  type Producer,
  type ProducerConfig,
} from 'kafkajs';
import {
  KafkaProducerPort,
  type KafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import {
  KAFKA_CONFIG,
  loadKafkaConfig,
  type KafkaConfig,
  type KafkaProducerClientConfig,
  type KafkaRetryConfig,
  type KafkaSaslConfig,
} from '../config/kafka.config';

export type KafkaProducerConfigInput =
  | KafkaConfig
  | KafkaProducerClientConfig
  | string
  | readonly string[];

interface ResolvedKafkaProducerConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetryConfig;
  readonly allowAutoTopicCreation: boolean;
}

function looksLikeBrokerList(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.includes(',') ||
    normalized.includes(':') ||
    normalized === 'localhost' ||
    normalized.startsWith('kafka')
  );
}

function normalizeBrokers(
  value: string | readonly string[] | undefined,
): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  const candidates = typeof value === 'string' ? value.split(',') : value;
  const brokers = candidates
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : undefined;
}

function isConfigObject(
  value: unknown,
): value is KafkaConfig | KafkaProducerClientConfig {
  return (
    (typeof value === 'object' && value !== null && !Array.isArray(value)) ||
    typeof value === 'function'
  );
}

function validNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function resolveProducerConfig(
  input?: KafkaProducerConfigInput,
  secondary?: string | readonly string[],
): ResolvedKafkaProducerConfig {
  const environment = loadKafkaConfig();
  const source = isConfigObject(input) ? input : undefined;

  let clientId: string | undefined;
  let brokerSetting: string | readonly string[] | undefined;

  if (Array.isArray(input)) {
    brokerSetting = input;
    if (typeof secondary === 'string') {
      clientId = secondary;
    }
  } else if (typeof input === 'string') {
    if (Array.isArray(secondary)) {
      clientId = input;
      brokerSetting = secondary;
    } else if (typeof secondary === 'string') {
      if (
        looksLikeBrokerList(secondary) &&
        !looksLikeBrokerList(input)
      ) {
        clientId = input;
        brokerSetting = secondary;
      } else {
        brokerSetting = input;
        clientId = secondary;
      }
    } else if (looksLikeBrokerList(input)) {
      brokerSetting = input;
    } else {
      clientId = input;
    }
  } else if (source !== undefined) {
    clientId = source.clientId;
    brokerSetting = source.brokers;
  } else if (typeof secondary === 'string') {
    clientId = secondary;
  }

  clientId = clientId ?? source?.clientId;
  brokerSetting = brokerSetting ?? source?.brokers;

  const retry: KafkaRetryConfig = {
    retries: validNumber(source?.retry?.retries, environment.retry.retries),
    initialRetryTime: validNumber(
      source?.retry?.initialRetryTime,
      environment.retry.initialRetryTime,
    ),
    maxRetryTime: validNumber(
      source?.retry?.maxRetryTime,
      environment.retry.maxRetryTime,
    ),
    factor: validNumber(source?.retry?.factor, environment.retry.factor),
    multiplier: validNumber(
      source?.retry?.multiplier,
      environment.retry.multiplier,
    ),
  };

  const sasl = source?.sasl ?? environment.sasl;

  return {
    clientId:
      typeof clientId === 'string' && clientId.trim().length > 0
        ? clientId.trim()
        : environment.clientId,
    brokers: normalizeBrokers(brokerSetting) ?? environment.brokers,
    ssl: source?.ssl ?? environment.ssl,
    ...(sasl !== undefined ? { sasl } : {}),
    connectionTimeout: validNumber(
      source?.connectionTimeout,
      environment.connectionTimeout,
    ),
    requestTimeout: validNumber(
      source?.requestTimeout,
      environment.requestTimeout,
    ),
    retry,
    allowAutoTopicCreation:
      source?.allowAutoTopicCreation ??
      environment.allowAutoTopicCreation ??
      false,
  };
}

function toRetryOptions(
  retry: KafkaRetryConfig,
): NonNullable<KafkaJsOptions['retry']> {
  return {
    retries: retry.retries,
    initialRetryTime: retry.initialRetryTime,
    maxRetryTime: retry.maxRetryTime,
    factor: retry.factor,
    multiplier: retry.multiplier,
  };
}

function toSaslOptions(
  sasl: KafkaSaslConfig,
): NonNullable<KafkaJsOptions['sasl']> {
  const credentials = {
    username: sasl.username,
    password: sasl.password,
  };

  switch (sasl.mechanism) {
    case 'scram-sha-256':
      return { mechanism: 'scram-sha-256', ...credentials };
    case 'scram-sha-512':
      return { mechanism: 'scram-sha-512', ...credentials };
    default:
      return { mechanism: 'plain', ...credentials };
  }
}

/**
 * Adaptador de salida hacia Kafka. La conexión es perezosa: construir el
 * módulo o el cliente nunca abre sockets ni requiere que el broker exista.
 */
@Injectable()
export class KafkaProducerClient
  extends KafkaProducerPort
  implements OnModuleDestroy, OnApplicationShutdown
{
  private readonly config: ResolvedKafkaProducerConfig;
  private producer?: Producer;
  private connectionPromise?: Promise<void>;
  private connected = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG)
    config?: KafkaProducerConfigInput,
    @Optional() clientIdOrBrokers?: string | readonly string[],
  ) {
    super();
    this.config = resolveProducerConfig(config, clientIdOrBrokers);
  }

  get isConnected(): boolean {
    return this.connected;
  }

  async connect(): Promise<void> {
    await this.getConnectedProducer();
  }

  async publish(record: KafkaProducerRecord): Promise<void> {
    const topic = record.topic.trim();
    const key = record.key.trim();

    if (topic.length === 0 || key.length === 0) {
      throw new TypeError('Kafka records require a topic and a partition key.');
    }

    const producer = await this.getConnectedProducer();
    const message = {
      key,
      value: record.value,
      ...(record.headers !== undefined
        ? { headers: { ...record.headers } }
        : {}),
      ...(record.timestamp !== undefined
        ? { timestamp: record.timestamp }
        : {}),
    };

    await producer.send({
      topic,
      messages: [message],
      acks: -1,
      timeout: this.config.requestTimeout,
    });
  }

  async send(record: KafkaProducerRecord): Promise<void> {
    await this.publish(record);
  }

  async disconnect(): Promise<void> {
    await this.close();
  }

  async close(): Promise<void> {
    const pendingConnection = this.connectionPromise;

    if (pendingConnection !== undefined) {
      try {
        await pendingConnection;
      } catch {
        // El fallo de conexión ya se propagó al publicador; no queda un
        // producer conectado que deba cerrarse.
      }
    }

    const producer = this.producer;

    try {
      if (producer !== undefined && this.connected) {
        await producer.disconnect();
      }
    } finally {
      this.connected = false;
      this.connectionPromise = undefined;
      this.producer = undefined;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.close();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.close();
  }

  private getOrCreateProducer(): Producer {
    if (this.producer === undefined) {
      const kafka = new Kafka(this.buildKafkaOptions());
      const producerConfig: ProducerConfig = {
        allowAutoTopicCreation: this.config.allowAutoTopicCreation,
        idempotent: true,
        maxInFlightRequests: 1,
        retry: toRetryOptions(this.config.retry),
      };

      this.producer = kafka.producer(producerConfig);
    }

    return this.producer;
  }

  private async getConnectedProducer(): Promise<Producer> {
    const producer = this.getOrCreateProducer();

    if (this.connected) {
      return producer;
    }

    if (this.connectionPromise === undefined) {
      this.connectionPromise = Promise.resolve()
        .then(() => producer.connect())
        .then(() => {
          this.connected = true;
        })
        .catch((error: unknown) => {
          this.connectionPromise = undefined;
          this.producer = undefined;
          this.connected = false;
          throw error;
        });
    }

    await this.connectionPromise;
    return producer;
  }

  private buildKafkaOptions(): KafkaJsOptions {
    const options: KafkaJsOptions = {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      requestTimeout: this.config.requestTimeout,
      retry: toRetryOptions(this.config.retry),
      logLevel: logLevel.WARN,
    };

    if (this.config.ssl) {
      options.ssl = true;
    }

    if (this.config.sasl !== undefined) {
      options.sasl = toSaslOptions(this.config.sasl);
    }

    return options;
  }
}

export { KafkaProducerClient as KafkaProducer };
export { KafkaProducerClient as KafkaProducerAdapter };
export const KAFKA_PRODUCER_CLIENT = KafkaProducerClient;

export default KafkaProducerClient;