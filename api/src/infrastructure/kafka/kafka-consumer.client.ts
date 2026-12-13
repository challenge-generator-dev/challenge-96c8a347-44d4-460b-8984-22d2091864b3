import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import {
  Consumer,
  EachBatchPayload,
  Kafka,
  KafkaConfig,
  KafkaMessage,
  logLevel,
} from 'kafkajs';
import {
  KafkaConsumerPort as KafkaConsumer,
  KafkaConsumerMessageHandler,
  KafkaIncomingMessage,
  KafkaOffsetCommit,
} from '../../domain/ports/kafka-consumer.port';
import { KafkaTopicConfig } from '../config/kafka.config';

export const KAFKA_CONSUMER_CLIENT = 'KAFKA_CONSUMER_CLIENT';
export const KAFKA_CONSUMER_CONFIG = 'KAFKA_CONSUMER_CONFIG';

export interface KafkaConsumerClientOptions {
  readonly clientId?: string;
  readonly brokers?: string | readonly string[];
  readonly groupId?: string;
  readonly topic?: string;
  readonly fromBeginning?: boolean;
  readonly ssl?: boolean;
  readonly connectionTimeoutMs?: number;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
  readonly retryDelayMs?: number;
  readonly maxRetries?: number;
}

export type KafkaConsumerConfigInput =
  | KafkaTopicConfig
  | KafkaConsumerClientOptions
  | string;

interface ResolvedConsumerOptions {
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly brokers: readonly string[];
  readonly fromBeginning: boolean;
  readonly ssl: boolean;
  readonly connectionTimeoutMs: number;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly retryDelayMs: number;
  readonly maxRetries: number;
}

interface PendingCommit {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function readEnvironment(name: string): string | undefined {
  const value = process.env[name];
  return value !== undefined && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readString(
  source: unknown,
  keys: readonly string[],
): string | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

function readBoolean(
  source: unknown,
  keys: readonly string[],
): boolean | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      if (value.toLowerCase() === 'true') {
        return true;
      }
      if (value.toLowerCase() === 'false') {
        return false;
      }
    }
  }

  return undefined;
}

function readPositiveNumber(
  source: unknown,
  keys: readonly string[],
): number | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value;
    }
  }

  return undefined;
}

function splitBrokers(value: string): string[] {
  return value
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
}

function resolveBrokers(config: unknown): string[] {
  const record = asRecord(config);
  const configured = record?.brokers ?? record?.bootstrapServers;

  if (Array.isArray(configured)) {
    const brokers = configured
      .filter(
        (broker): broker is string =>
          typeof broker === 'string' && broker.trim().length > 0,
      )
      .map((broker) => broker.trim());

    if (brokers.length > 0) {
      return brokers;
    }
  }

  if (typeof configured === 'string' && configured.trim().length > 0) {
    return splitBrokers(configured);
  }

  const fromEnvironment =
    readEnvironment('KAFKA_BROKERS') ?? readEnvironment('KAFKA_BROKER');

  return splitBrokers(fromEnvironment ?? 'localhost:9092');
}

function resolveTopic(config: unknown): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'topic',
    'topicName',
    'orderEventsTopic',
    'orderEventsTopicName',
    'orderEvents',
    'eventsTopic',
    'ordersTopic',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);
  const nested = readString(topics, [
    'orderEvents',
    'orderEventsTopic',
    'orders',
    'events',
    'topic',
  ]);

  return (
    nested ??
    readEnvironment('KAFKA_ORDER_EVENTS_TOPIC') ??
    readEnvironment('KAFKA_TOPIC') ??
    'order-events'
  );
}

function resolveConsumerOptions(
  config: KafkaConsumerConfigInput | undefined,
): ResolvedConsumerOptions {
  const clientId =
    readString(config, ['clientId', 'client', 'id']) ??
    readEnvironment('KAFKA_CLIENT_ID') ??
    'order-events-api';

  const groupId =
    readString(config, ['groupId', 'consumerGroupId', 'consumerGroup']) ??
    readEnvironment('KAFKA_GROUP_ID') ??
    readEnvironment('KAFKA_CONSUMER_GROUP_ID') ??
    'order-events-api';

  const fromBeginning =
    readBoolean(config, ['fromBeginning', 'readFromBeginning']) ??
    readEnvironment('KAFKA_FROM_BEGINNING') === 'true';

  const ssl =
    readBoolean(config, ['ssl', 'tls']) ??
    readEnvironment('KAFKA_SSL') === 'true';

  return {
    clientId,
    groupId,
    brokers: resolveBrokers(config),
    topic: resolveTopic(config),
    fromBeginning,
    ssl,
    connectionTimeoutMs:
      readPositiveNumber(config, [
        'connectionTimeoutMs',
        'connectionTimeout',
      ]) ?? 5000,
    sessionTimeoutMs:
      readPositiveNumber(config, ['sessionTimeoutMs', 'sessionTimeout']) ??
      30000,
    heartbeatIntervalMs:
      readPositiveNumber(config, [
        'heartbeatIntervalMs',
        'heartbeatInterval',
      ]) ?? 3000,
    retryDelayMs:
      readPositiveNumber(config, [
        'retryDelayMs',
        'retryDelay',
        'reconnectDelayMs',
      ]) ?? 3000,
    maxRetries:
      readPositiveNumber(config, ['maxRetries', 'retries']) ?? 8,
  };
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string' ? error : 'error desconocido';
}

function commitKey(topic: string, partition: number): string {
  return `${topic}:${partition}`;
}

function toNextOffset(offset: string): string | undefined {
  if (!/^\d+$/.test(offset)) {
    return undefined;
  }

  return (BigInt(offset) + 1n).toString();
}

/**
 * Adaptador de salida que consume el topic de eventos de órdenes.
 * La lógica de suscripción al handler y la gestión de partes vive aquí;
 * el consumo secuencial y la confirmación de offsets se delegan en la pieza
 * KafkaOrderEventConsumer, y la difusión en tiempo real en OrderRealtimeHub.
 */
@Injectable()
export class KafkaConsumerClient implements KafkaConsumer, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly options: ResolvedConsumerOptions;
  private readonly pendingCommits = new Map<string, PendingCommit>();
  private readonly resumeTimers = new Set<NodeJS.Timeout>();
  private consumer?: Consumer;
  private handler?: KafkaConsumerMessageHandler;
  private stopSignal: Promise<void> = Promise.resolve();
  private resolveStop?: () => void;
  private waitInterrupt?: () => void;
  private started = false;
  private stopped = false;
  private connected = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONSUMER_CONFIG)
    config?: KafkaConsumerConfigInput,
  ) {
    this.options = resolveConsumerOptions(config);
    this.stopSignal = new Promise<void>((resolve) => {
      this.resolveStop = resolve;
    });
  }

  /**
   * Registra el manejador e inicia el ciclo de conexión en segundo plano.
   * La promesa no espera al broker: la aplicación puede arrancar aunque Kafka
   * todavía no esté disponible y el consumidor reintenta hasta suscribirse.
   */
  async subscribe(handler: KafkaConsumerMessageHandler): Promise<void> {
    if (typeof handler !== 'function') {
      throw new TypeError(
        'El consumidor Kafka requiere un manejador de mensajes.',
      );
    }

    this.handler = handler;

    if (this.started) {
      return;
    }

    this.started = true;
    this.stopped = false;

    void this.runLoop().catch((error: unknown) => {
      this.logger.error(
        `El ciclo del consumidor Kafka terminó de forma inesperada: ${describeError(error)}`,
      );
    });
  }

  async commitOffset(commit: KafkaOffsetCommit): Promise<void> {
    if (
      !commit ||
      typeof commit.topic !== 'string' ||
      commit.topic.trim().length === 0 ||
      !Number.isInteger(commit.partition) ||
      commit.partition < 0
    ) {
      throw new TypeError('La confirmación de offset Kafka es inválida.');
    }

    const nextOffset = toNextOffset(commit.offset);

    if (nextOffset === undefined) {
      throw new TypeError(
        `El offset ${String(commit.offset)} no es un offset Kafka válido.`,
      );
    }

    this.pendingCommits.set(commitKey(commit.topic, commit.partition), {
      topic: commit.topic,
      partition: commit.partition,
      offset: nextOffset,
    });

    await this.flushPendingCommits();
  }

  async stop(): Promise<void> {
    if (this.stopped) {
      return;
    }

    this.stopped = true;
    this.connected = false;

    for (const timer of this.resumeTimers) {
      clearTimeout(timer);
    }
    this.resumeTimers.clear();

    this.resolveStop?.();
    this.interruptWait();
    await this.disconnectCurrentConsumer();
    this.pendingCommits.clear();
    this.logger.log('Consumidor Kafka detenido.');
  }

  async disconnect(): Promise<void> {
    await this.stop();
  }

  async unsubscribe(): Promise<void> {
    await this.stop();
  }

  async onModuleDestroy(): Promise<void> {
    await this.stop();
  }

  private async runLoop(): Promise<void> {
    let consecutiveFailures = 0;

    while (!this.stopped) {
      try {
        await this.consumeOnce();
        consecutiveFailures = 0;
      } catch (error) {
        if (this.stopped) {
          break;
        }

        consecutiveFailures += 1;
        this.connected = false;
        await this.disconnectCurrentConsumer();

        this.logger.error(
          `Fallo el ciclo de consumo Kafka (intento ${consecutiveFailures}): ${describeError(error)}`,
        );

        if (consecutiveFailures >= this.options.maxRetries) {
          this.logger.warn(
            'Se alcanzó el máximo de reintentos consecutivos; se continuará reintentando en segundo plano.',
          );
          consecutiveFailures = 0;
        }

        await this.waitBeforeRetry();
      }
    }
  }

  private async consumeOnce(): Promise<void> {
    const kafka = new Kafka(this.buildKafkaOptions());
    const consumer = kafka.consumer({
      groupId: this.options.groupId,
      sessionTimeout: this.options.sessionTimeoutMs,
      heartbeatInterval: this.options.heartbeatIntervalMs,
      retry: {
        retries: this.options.maxRetries,
      },
    });

    this.consumer = consumer;
    this.registerConsumerEvents(consumer);

    await consumer.connect();

    if (this.stopped) {
      await this.disconnectCurrentConsumer();
      return;
    }

    this.connected = true;

    await consumer.subscribe({
      topic: this.options.topic,
      fromBeginning: this.options.fromBeginning,
    });

    await consumer.run({
      autoCommit: false,
      eachBatchAutoResolve: false,
      eachBatch: async (payload: EachBatchPayload): Promise<void> => {
        await this.processBatch(payload);
      },
    });

    this.logger.log(
      `Consumidor suscrito al topic ${this.options.topic} con grupo ${this.options.groupId}.`,
    );

    await this.waitForStopOrCrash();

    if (!this.stopped) {
      throw new Error(
        'El consumidor Kafka dejó de ejecutarse sin una señal de apagado.',
      );
    }
  }

  private buildKafkaOptions(): KafkaConfig {
    return {
      clientId: this.options.clientId,
      brokers: [...this.options.brokers],
      ssl: this.options.ssl,
      connectionTimeout: this.options.connectionTimeoutMs,
      logLevel: logLevel.ERROR,
      retry: {
        retries: this.options.maxRetries,
      },
    };
  }

  private registerConsumerEvents(consumer: Consumer): void {
    consumer.on(consumer.events.CONNECT, () => {
      this.connected = true;
      this.logger.log('Consumidor Kafka conectado.');
    });

    consumer.on(consumer.events.DISCONNECT, () => {
      this.connected = false;
      this.logger.warn('Consumidor Kafka desconectado.');
    });

    consumer.on(consumer.events.CRASH, (event) => {
      const payload = event.payload as
        | { error?: unknown; restart?: boolean }
        | undefined;

      this.connected = false;
      this.logger.error(
        `El consumidor Kafka reportó un crash: ${
          payload?.error !== undefined
            ? describeError(payload.error)
            : 'error desconocido'
        }`,
      );

      if (payload?.restart !== true) {
        this.interruptWait();
      }
    });
  }

  /**
   * Entrega cada mensaje de forma secuencial. El offset solo se resuelve
   * después de que el manejador termine; si falla, se pausa la partición y
   * no se confirma nada para preservar la semántica de al menos una entrega.
   */
  private async processBatch(payload: EachBatchPayload): Promise<void> {
    const { batch, resolveOffset, heartbeat, isRunning, isStale, pause } =
      payload;
    const handler = this.handler;

    if (!handler) {
      this.logger.warn(
        'Se recibió un lote sin manejador registrado; el lote no se procesará.',
      );
      return;
    }

    for (const message of batch.messages) {
      if (!isRunning() || isStale()) {
        return;
      }

      const incoming = this.toIncomingMessage(
        batch.topic,
        batch.partition,
        message,
      );

      try {
        await handler(incoming);
      } catch (error) {
        this.logger.error(
          `Fallo el procesamiento de ${incoming.topic}/${incoming.partition}@${incoming.offset}; el offset queda sin confirmar: ${describeError(error)}`,
        );

        const resume = pause();
        const timer = setTimeout(() => {
          this.resumeTimers.delete(timer);
          try {
            resume();
          } catch {
            // La partición pudo cerrarse mientras estaba pausada.
          }
        }, 1000);
        this.resumeTimers.add(timer);
        return;
      }

      resolveOffset(message.offset);

      const nextOffset = toNextOffset(message.offset);
      if (nextOffset !== undefined) {
        this.pendingCommits.set(commitKey(batch.topic, batch.partition), {
          topic: batch.topic,
          partition: batch.partition,
          offset: nextOffset,
        });
      }

      await this.flushPendingCommits();

      try {
        await heartbeat();
      } catch (error) {
        this.logger.warn(
          `No se pudo enviar heartbeat tras procesar ${incoming.offset}: ${describeError(error)}`,
        );
        return;
      }
    }
  }

  private toIncomingMessage(
    topic: string,
    partition: number,
    message: KafkaMessage,
  ): KafkaIncomingMessage {
    const headers: Record<string, string | Uint8Array | undefined> = {};

    for (const [name, value] of Object.entries(message.headers ?? {})) {
      headers[name] = this.normalizeHeader(value);
    }

    return {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : '',
      headers,
      timestamp: message.timestamp,
    };
  }

  private normalizeHeader(
    value: unknown,
  ): string | Uint8Array | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Uint8Array) {
      return new Uint8Array(value);
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const normalized = this.normalizeHeader(item);
        if (normalized !== undefined) {
          return normalized;
        }
      }
      return undefined;
    }

    return String(value);
  }

  private async flushPendingCommits(): Promise<void> {
    const consumer = this.consumer;

    if (!consumer || !this.connected || this.pendingCommits.size === 0) {
      return;
    }

    const pending = [...this.pendingCommits.entries()];

    try {
      await consumer.commitOffsets(
        pending.map(([, commit]) => ({
          topic: commit.topic,
          partition: commit.partition,
          offset: commit.offset,
        })),
      );

      for (const [key] of pending) {
        this.pendingCommits.delete(key);
      }
    } catch (error) {
      this.logger.warn(
        `No se pudieron reenviar offsets pendientes: ${describeError(error)}`,
      );
    }
  }

  private async disconnectCurrentConsumer(): Promise<void> {
    const consumer = this.consumer;
    this.consumer = undefined;
    this.connected = false;

    if (!consumer) {
      return;
    }

    try {
      await consumer.disconnect();
    } catch (error) {
      this.logger.warn(
        `No se pudo cerrar el consumidor Kafka limpiamente: ${describeError(error)}`,
      );
    }
  }

  private async waitBeforeRetry(): Promise<void> {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.resumeTimers.delete(timer);
        resolve();
      }, this.options.retryDelayMs);

      this.resumeTimers.add(timer);
    });
  }

  private waitForStopOrCrash(): Promise<void> {
    return new Promise<void>((resolve) => {
      let settled = false;

      const finish = (): void => {
        if (settled) {
          return;
        }
        settled = true;
        this.waitInterrupt = undefined;
        resolve();
      };

      this.waitInterrupt = finish;
      void this.stopSignal.then(finish);
    });
  }

  private interruptWait(): void {
    const interrupt = this.waitInterrupt;
    this.waitInterrupt = undefined;
    interrupt?.();
  }
}