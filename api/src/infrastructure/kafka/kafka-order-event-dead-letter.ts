import {
  Inject,
  Injectable,
  Logger,
  Optional,
} from '@nestjs/common';
import {
  KafkaProducerPort as KafkaProducer,
  createKafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import { OrderEventDeadLetter } from '../../domain/ports/order-event-dead-letter.port';
import { KafkaTopicConfig } from '../config/kafka.config';

export const KAFKA_ORDER_EVENT_DEAD_LETTER =
  'KAFKA_ORDER_EVENT_DEAD_LETTER';
export const KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG =
  'KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG';

export type OrderEventDeadLetterPort = OrderEventDeadLetter;

export interface OrderEventDeadLetterRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key?: string | null;
  readonly payload?: unknown;
  readonly value?: unknown;
  readonly reason: string;
  readonly error?: unknown;
  readonly headers?: Readonly<Record<string, unknown>>;
  readonly timestamp?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface KafkaOrderEventDeadLetterOptions {
  readonly deadLetterTopic?: string;
  readonly dltTopic?: string;
  readonly sourceTopic?: string;
  readonly orderEventsTopic?: string;
  readonly includeErrorStack?: boolean;
}

export type KafkaOrderEventDeadLetterConfig =
  | KafkaTopicConfig
  | KafkaOrderEventDeadLetterOptions
  | string;

export class OrderEventDeadLetterPublishError extends Error {
  readonly topic: string;
  readonly cause?: unknown;

  constructor(topic: string, cause: unknown) {
    super(`No se pudo publicar el mensaje fallido en el topic ${topic}.`);
    this.name = 'OrderEventDeadLetterPublishError';
    this.topic = topic;
    this.cause = cause;
  }
}

interface NormalizedDeadLetterMessage {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly payload: unknown;
  readonly rawPayload?: string;
  readonly reason: string;
  readonly error?: unknown;
  readonly headers?: Readonly<Record<string, unknown>>;
  readonly timestamp?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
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
  }

  return undefined;
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string' ? error : 'error desconocido';
}

function resolveSourceTopic(config: unknown): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'sourceTopic',
    'orderEventsTopic',
    'orderEventsTopicName',
    'orderEvents',
    'eventsTopic',
    'ordersTopic',
    'topic',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);

  return (
    readString(topics, [
      'orderEvents',
      'orderEventsTopic',
      'orders',
      'events',
    ]) ??
    readEnvironment('KAFKA_ORDER_EVENTS_TOPIC') ??
    readEnvironment('KAFKA_TOPIC') ??
    'order-events'
  );
}

function resolveDeadLetterTopic(
  config: unknown,
  sourceTopic: string,
): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'deadLetterTopic',
    'deadLetterTopicName',
    'dltTopic',
    'orderEventsDeadLetterTopic',
    'deadLetter',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);
  const nested = readString(topics, [
    'deadLetter',
    'deadLetterTopic',
    'dlt',
    'orderEventsDeadLetter',
  ]);

  if (nested) {
    return nested;
  }

  return readEnvironment('KAFKA_DEAD_LETTER_TOPIC') ?? `${sourceTopic}.dlt`;
}

function parsePayload(payload: unknown): { parsed: unknown; raw?: string } {
  if (typeof payload === 'string') {
    try {
      return { parsed: JSON.parse(payload), raw: payload };
    } catch {
      return { parsed: payload, raw: payload };
    }
  }

  if (payload instanceof Uint8Array) {
    return parsePayload(Buffer.from(payload).toString('utf8'));
  }

  return { parsed: payload };
}

function toJsonSafe(value: unknown): unknown {
  const seen = new WeakSet<object>();

  try {
    const serialized = JSON.stringify(value, (_key, current: unknown) => {
      if (typeof current === 'bigint') {
        return current.toString();
      }

      if (typeof current === 'object' && current !== null) {
        if (seen.has(current)) {
          return '[Circular]';
        }
        seen.add(current);
      }

      return current;
    });

    return serialized === undefined ? null : JSON.parse(serialized);
  } catch {
    return '[Payload no serializable]';
  }
}

function serializeError(
  error: unknown,
  includeStack: boolean,
): Record<string, unknown> | undefined {
  if (error === undefined || error === null) {
    return undefined;
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      ...(includeStack && error.stack !== undefined
        ? { stack: error.stack }
        : {}),
    };
  }

  if (typeof error === 'string') {
    return { message: error };
  }

  return { message: describeError(error), detail: toJsonSafe(error) };
}

function sanitizeHeader(value: string): string {
  const sanitized = value.replace(/[\r\n]+/g, ' ').trim();
  return sanitized.length > 500 ? `${sanitized.slice(0, 497)}...` : sanitized;
}

@Injectable()
export class KafkaOrderEventDeadLetter {
  private readonly logger = new Logger(KafkaOrderEventDeadLetter.name);
  private readonly deadLetterTopic: string;
  private readonly sourceTopic: string;
  private readonly includeErrorStack: boolean;

  constructor(
    private readonly producer: KafkaProducer,
    @Optional()
    @Inject(KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG)
    config?: KafkaOrderEventDeadLetterConfig,
  ) {
    this.sourceTopic = resolveSourceTopic(config);
    this.deadLetterTopic = resolveDeadLetterTopic(config, this.sourceTopic);
    this.includeErrorStack =
      readBoolean(config, ['includeErrorStack']) ?? true;
  }

  /**
   * Publica el mensaje fallido conservando payload original, motivo y
   * metadatos de ubicación. Si el producer falla se propaga el error para
   * que el consumidor no confirme el offset y el mensaje pueda reintentarse.
   */
  async publish(
    record: OrderEventDeadLetterRecord,
    reason?: string,
    error?: unknown,
  ): Promise<void> {
    if (!this.producer || typeof this.producer.publish !== 'function') {
      throw new TypeError(
        'El dead-letter requiere un productor Kafka operativo.',
      );
    }

    const failedAt = new Date().toISOString();
    const message = this.normalize(record, reason, error);
    const { parsed } = parsePayload(message.payload);
    const payload = this.buildPayload(message, parsed, failedAt);
    const key = this.resolvePartitionKey(message, parsed);
    const producerRecord = createKafkaProducerRecord({
      topic: this.deadLetterTopic,
      key,
      payload,
      headers: this.buildHeaders(message, failedAt),
      timestamp: failedAt,
    });

    try {
      await this.producer.publish(producerRecord);
    } catch (publishError) {
      this.logger.error(
        `No se pudo publicar en dead-letter ${this.deadLetterTopic} el mensaje ${message.topic}/${message.partition}@${message.offset}: ${describeError(publishError)}`,
      );
      throw new OrderEventDeadLetterPublishError(
        this.deadLetterTopic,
        publishError,
      );
    }

    this.logger.warn(
      `Mensaje ${message.topic}/${message.partition}@${message.offset} derivado a ${this.deadLetterTopic}: ${message.reason}`,
    );
  }

  async send(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async write(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async deadLetter(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async handle(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async emit(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  private normalize(
    record: OrderEventDeadLetterRecord,
    reason?: string,
    error?: unknown,
  ): NormalizedDeadLetterMessage {
    const source = asRecord(record) ?? {};
    const payloadCandidate =
      source.payload ?? source.value ?? source.body ?? source.data;
    const rawPayload = this.extractRawPayload(payloadCandidate);
    const rawKey = source.key ?? source.messageKey;

    return {
      topic:
        readString(source, ['topic', 'originalTopic', 'sourceTopic']) ??
        this.sourceTopic,
      partition: typeof source.partition === 'number' ? source.partition : 0,
      offset: readString(source, ['offset']) ?? '0',
      key: this.normalizeKey(rawKey),
      payload: payloadCandidate,
      ...(rawPayload !== undefined ? { rawPayload } : {}),
      reason:
        reason ??
        readString(source, ['reason', 'detail', 'errorMessage', 'message']) ??
        'unknown',
      error: error ?? source.error,
      headers: asRecord(source.headers),
      timestamp: readString(source, ['timestamp', 'occurredAt']),
      metadata: asRecord(source.metadata),
    };
  }

  private extractRawPayload(payload: unknown): string | undefined {
    if (typeof payload === 'string') {
      return payload;
    }

    if (payload instanceof Uint8Array) {
      return Buffer.from(payload).toString('utf8');
    }

    return undefined;
  }

  private normalizeKey(key: unknown): string | null {
    if (typeof key === 'string') {
      return key;
    }

    if (key instanceof Uint8Array) {
      return Buffer.from(key).toString('utf8');
    }

    return null;
  }

  private buildPayload(
    message: NormalizedDeadLetterMessage,
    parsedPayload: unknown,
    failedAt: string,
  ): Record<string, unknown> {
    const payloadRecord = asRecord(parsedPayload);

    return {
      eventId: readString(payloadRecord, ['eventId']) ?? null,
      orderId: readString(payloadRecord, ['orderId']) ?? null,
      sourceTopic: message.topic,
      sourcePartition: message.partition,
      sourceOffset: message.offset,
      sourceKey: message.key,
      payload: toJsonSafe(parsedPayload),
      rawPayload: message.rawPayload ?? null,
      reason: message.reason,
      error: serializeError(message.error, this.includeErrorStack) ?? null,
      headers:
        message.headers !== undefined ? toJsonSafe(message.headers) : null,
      timestamp: message.timestamp ?? null,
      metadata: {
        ...(message.metadata ?? {}),
        sourceTopic: message.topic,
        deadLetterTopic: this.deadLetterTopic,
        failedAt,
      },
      failedAt,
    };
  }

  private buildHeaders(
    message: NormalizedDeadLetterMessage,
    failedAt: string,
  ): Record<string, string> {
    const headers: Record<string, string> = {
      'x-dead-letter-reason': sanitizeHeader(message.reason),
      'x-dead-letter-topic': this.deadLetterTopic,
      'x-dead-letter-failed-at': failedAt,
      'x-original-topic': message.topic,
      'x-original-partition': String(message.partition),
      'x-original-offset': message.offset,
    };

    if (message.key !== null && message.key.trim().length > 0) {
      headers['x-original-key'] = sanitizeHeader(message.key);
    }

    return headers;
  }

  private resolvePartitionKey(
    message: NormalizedDeadLetterMessage,
    parsedPayload: unknown,
  ): string {
    if (message.key !== null && message.key.trim().length > 0) {
      return message.key.trim();
    }

    const payloadRecord = asRecord(parsedPayload);
    const orderId = readString(payloadRecord, ['orderId']);

    if (orderId) {
      return orderId;
    }

    const eventId = readString(payloadRecord, ['eventId']);

    if (eventId) {
      return eventId;
    }

    return `${message.topic}:${message.partition}:${message.offset}`;
  }
}