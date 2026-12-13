import { Injectable, Optional } from '@nestjs/common';

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface KafkaSaslConfig {
  readonly mechanism: KafkaSaslMechanism;
  readonly username: string;
  readonly password: string;
}

export interface KafkaRetryConfig {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaTopicsConfig {
  readonly orderEvents: string;
  readonly orderEventsTopic: string;
  readonly orderEventsTopicName: string;
  readonly deadLetter: string;
  readonly deadLetterTopic: string;
  readonly orderEventsDeadLetter: string;
  readonly orderEventsDeadLetterTopic: string;
  readonly orderEventsDlq: string;
  readonly orderEventsDlqTopic: string;
}

export interface KafkaTopicConfig {
  readonly topic: string;
  readonly topicName: string;
  readonly orderEvents: string;
  readonly orderEventsTopic: string;
  readonly orderEventsTopicName: string;
  readonly deadLetter: string;
  readonly deadLetterTopic: string;
  readonly orderEventsDeadLetter: string;
  readonly orderEventsDeadLetterTopic: string;
  readonly orderEventsDlq: string;
  readonly topics: KafkaTopicsConfig;
}

export interface KafkaConfig extends KafkaTopicConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly groupId: string;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetryConfig;
  readonly allowAutoTopicCreation?: boolean;
}

/**
 * Forma parcial que aceptan los adaptadores cuando se construyen de manera
 * explícita. La configuración cargada desde entorno siempre es completa.
 */
export interface KafkaProducerClientConfig {
  readonly clientId?: string;
  readonly brokers?: readonly string[];
  readonly ssl?: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout?: number;
  readonly requestTimeout?: number;
  readonly retry?: Partial<KafkaRetryConfig>;
  readonly allowAutoTopicCreation?: boolean;
}

export type KafkaTopics = KafkaTopicsConfig;
export type KafkaConfigOptions = KafkaConfig;
export type KafkaClientConfig = KafkaConfig;
export type KafkaConsumerConfig = KafkaConfig;
export type KafkaProducerConfig = KafkaProducerClientConfig;

const DEFAULT_BROKER = 'localhost:9092';
const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

function readSetting(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: string,
): string {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function readInteger(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
): number {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function readDecimal(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
): number {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function readBoolean(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: boolean,
): boolean {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const normalized = raw.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }
  return fallback;
}

function readBrokers(env: NodeJS.ProcessEnv): string[] {
  const configured = readSetting(
    env,
    [
      'KAFKA_BROKERS',
      'KAFKA_BROKER_LIST',
      'KAFKA_BOOTSTRAP_SERVERS',
      'BOOTSTRAP_SERVERS',
    ],
    DEFAULT_BROKER,
  );

  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : [DEFAULT_BROKER];
}

function readSasl(env: NodeJS.ProcessEnv): KafkaSaslConfig | undefined {
  const username = readSetting(
    env,
    ['KAFKA_SASL_USERNAME', 'KAFKA_USERNAME'],
    '',
  );

  if (username === '') {
    return undefined;
  }

  const configuredMechanism = readSetting(
    env,
    ['KAFKA_SASL_MECHANISM'],
    'plain',
  ).toLowerCase();

  const mechanism: KafkaSaslMechanism =
    configuredMechanism === 'scram-sha-256' ||
    configuredMechanism === 'scram-sha-512'
      ? configuredMechanism
      : 'plain';

  return {
    mechanism,
    username,
    password: readSetting(
      env,
      ['KAFKA_SASL_PASSWORD', 'KAFKA_PASSWORD'],
      '',
    ),
  };
}

function buildTopics(
  orderEvents: string,
  deadLetter: string,
): KafkaTopicsConfig {
  return Object.freeze({
    orderEvents,
    orderEventsTopic: orderEvents,
    orderEventsTopicName: orderEvents,
    deadLetter,
    deadLetterTopic: deadLetter,
    orderEventsDeadLetter: deadLetter,
    orderEventsDeadLetterTopic: deadLetter,
    orderEventsDlq: deadLetter,
    orderEventsDlqTopic: deadLetter,
  });
}

function buildTopicAliases(
  orderEvents: string,
  deadLetter: string,
): KafkaTopicConfig {
  return {
    topic: orderEvents,
    topicName: orderEvents,
    orderEvents,
    orderEventsTopic: orderEvents,
    orderEventsTopicName: orderEvents,
    deadLetter,
    deadLetterTopic: deadLetter,
    orderEventsDeadLetter: deadLetter,
    orderEventsDeadLetterTopic: deadLetter,
    orderEventsDlq: deadLetter,
    topics: buildTopics(orderEvents, deadLetter),
  };
}

function firstText(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function normalizeBrokers(
  brokers: string | readonly string[] | undefined,
): string[] | undefined {
  if (brokers === undefined) {
    return undefined;
  }

  const values = typeof brokers === 'string' ? brokers.split(',') : brokers;
  const normalized = values
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return normalized.length > 0 ? normalized : undefined;
}

/**
 * Lee configuración no secreta desde entorno. Ninguna variable es
 * obligatoria: el arranque local siempre dispone de valores utilizables.
 */
export function loadKafkaConfig(
  env: NodeJS.ProcessEnv = process.env,
): KafkaConfig {
  const orderEvents = readSetting(
    env,
    [
      'KAFKA_ORDER_EVENTS_TOPIC',
      'ORDER_EVENTS_TOPIC',
      'KAFKA_TOPIC_ORDER_EVENTS',
    ],
    DEFAULT_ORDER_EVENTS_TOPIC,
  );

  const deadLetter = readSetting(
    env,
    [
      'KAFKA_DEAD_LETTER_TOPIC',
      'KAFKA_ORDER_EVENTS_DLQ_TOPIC',
      'KAFKA_ORDER_EVENTS_DEAD_LETTER_TOPIC',
      'DEAD_LETTER_TOPIC',
    ],
    `${orderEvents}-dlq`,
  );

  const sasl = readSasl(env);

  return {
    clientId: readSetting(
      env,
      ['KAFKA_CLIENT_ID', 'CLIENT_ID'],
      'order-events-api',
    ),
    brokers: readBrokers(env),
    groupId: readSetting(
      env,
      ['KAFKA_GROUP_ID', 'KAFKA_CONSUMER_GROUP_ID', 'CONSUMER_GROUP_ID'],
      'order-events-consumer',
    ),
    ssl: readBoolean(env, ['KAFKA_SSL', 'KAFKA_SSL_ENABLED'], false),
    ...(sasl !== undefined ? { sasl } : {}),
    connectionTimeout: readInteger(
      env,
      ['KAFKA_CONNECTION_TIMEOUT', 'KAFKA_CONNECTION_TIMEOUT_MS'],
      10_000,
    ),
    requestTimeout: readInteger(
      env,
      ['KAFKA_REQUEST_TIMEOUT', 'KAFKA_REQUEST_TIMEOUT_MS'],
      30_000,
    ),
    retry: {
      retries: readInteger(env, ['KAFKA_RETRIES'], 5),
      initialRetryTime: readInteger(
        env,
        ['KAFKA_INITIAL_RETRY_TIME', 'KAFKA_RETRY_INITIAL_MS'],
        300,
      ),
      maxRetryTime: readInteger(
        env,
        ['KAFKA_MAX_RETRY_TIME', 'KAFKA_RETRY_MAX_MS'],
        30_000,
      ),
      factor: readDecimal(env, ['KAFKA_RETRY_FACTOR'], 0.2),
      multiplier: readDecimal(env, ['KAFKA_RETRY_MULTIPLIER'], 2),
    },
    allowAutoTopicCreation: readBoolean(
      env,
      ['KAFKA_ALLOW_AUTO_TOPIC_CREATION'],
      false,
    ),
    ...buildTopicAliases(orderEvents, deadLetter),
  };
}

/**
 * Completa una configuración parcial sin perder los valores por defecto.
 * Resulta útil para pruebas y para adaptadores construidos manualmente.
 */
export function mergeKafkaConfig(
  base: KafkaConfig,
  override: Partial<KafkaConfig>,
): KafkaConfig {
  const orderEvents =
    firstText(
      override.orderEventsTopic,
      override.orderEvents,
      override.orderEventsTopicName,
      override.topics?.orderEvents,
      override.topics?.orderEventsTopic,
    ) ?? base.orderEvents;

  const deadLetter =
    firstText(
      override.deadLetterTopic,
      override.deadLetter,
      override.orderEventsDeadLetterTopic,
      override.orderEventsDlq,
      override.topics?.deadLetter,
      override.topics?.deadLetterTopic,
    ) ?? base.deadLetter;

  const retry: KafkaRetryConfig = {
    retries: override.retry?.retries ?? base.retry.retries,
    initialRetryTime:
      override.retry?.initialRetryTime ?? base.retry.initialRetryTime,
    maxRetryTime: override.retry?.maxRetryTime ?? base.retry.maxRetryTime,
    factor: override.retry?.factor ?? base.retry.factor,
    multiplier: override.retry?.multiplier ?? base.retry.multiplier,
  };

  return {
    clientId: firstText(override.clientId) ?? base.clientId,
    brokers: normalizeBrokers(override.brokers) ?? [...base.brokers],
    groupId: firstText(override.groupId) ?? base.groupId,
    ssl: override.ssl ?? base.ssl,
    sasl: override.sasl ?? base.sasl,
    connectionTimeout:
      override.connectionTimeout ?? base.connectionTimeout,
    requestTimeout: override.requestTimeout ?? base.requestTimeout,
    retry,
    allowAutoTopicCreation:
      override.allowAutoTopicCreation ?? base.allowAutoTopicCreation,
    ...buildTopicAliases(orderEvents, deadLetter),
  };
}

export const createKafkaConfig = loadKafkaConfig;
export const getKafkaConfig = loadKafkaConfig;
export const buildKafkaConfig = loadKafkaConfig;
export const loadKafkaConfiguration = loadKafkaConfig;

export type KafkaConfigFactory = KafkaConfig &
  ((env?: NodeJS.ProcessEnv) => KafkaConfig);

/**
 * Objeto invocable y, a la vez, configuración ya resuelta. Así puede usarse
 * como valor de proveedor, como factory o pasarse directamente a un adapter.
 */
export const kafkaConfig: KafkaConfigFactory = Object.assign(
  (env: NodeJS.ProcessEnv = process.env): KafkaConfig => loadKafkaConfig(env),
  loadKafkaConfig(),
);

export const KAFKA_CONFIG: KafkaConfigFactory = kafkaConfig;
export const KAFKA_CONFIG_TOKEN = KAFKA_CONFIG;

export const kafkaConfigProvider = {
  provide: KAFKA_CONFIG,
  useFactory: (): KafkaConfig => loadKafkaConfig(),
};

@Injectable()
export class KafkaConfigService {
  private readonly configuration: KafkaConfig;

  constructor(@Optional() config?: Partial<KafkaConfig>) {
    const base = loadKafkaConfig();
    this.configuration =
      config === undefined ? base : mergeKafkaConfig(base, config);
  }

  get config(): KafkaConfig {
    return this.configuration;
  }

  get value(): KafkaConfig {
    return this.configuration;
  }

  getKafkaConfig(): KafkaConfig {
    return this.configuration;
  }

  get clientId(): string {
    return this.configuration.clientId;
  }

  get brokers(): string[] {
    return [...this.configuration.brokers];
  }

  get groupId(): string {
    return this.configuration.groupId;
  }

  get ssl(): boolean {
    return this.configuration.ssl;
  }

  get sasl(): KafkaSaslConfig | undefined {
    return this.configuration.sasl;
  }

  get connectionTimeout(): number {
    return this.configuration.connectionTimeout;
  }

  get requestTimeout(): number {
    return this.configuration.requestTimeout;
  }

  get retry(): KafkaRetryConfig {
    return this.configuration.retry;
  }

  get topics(): KafkaTopicsConfig {
    return this.configuration.topics;
  }

  get orderEventsTopic(): string {
    return this.configuration.orderEventsTopic;
  }

  get deadLetterTopic(): string {
    return this.configuration.deadLetterTopic;
  }
}