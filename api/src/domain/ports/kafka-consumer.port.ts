export type KafkaMessageHeaderValue = string | Uint8Array | undefined;

export interface KafkaConsumerMessage {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key?: string | null;
  readonly value: string;
  readonly headers?: Readonly<Record<string, KafkaMessageHeaderValue>>;
  readonly timestamp?: string;
}

export type KafkaIncomingMessage = KafkaConsumerMessage;
export type KafkaConsumerRecord = KafkaConsumerMessage;

export interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly fromBeginning?: boolean;
}

export interface KafkaOffsetCommit {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

export type KafkaConsumerMessageHandler = (
  message: KafkaConsumerMessage,
) => Promise<void>;

export abstract class KafkaConsumerPort {
  abstract subscribe(handler: KafkaConsumerMessageHandler): Promise<void>;

  abstract commitOffset(commit: KafkaOffsetCommit): Promise<void>;
}

export const KAFKA_CONSUMER = KafkaConsumerPort;
export const KAFKA_CONSUMER_PORT = KafkaConsumerPort;

export class KafkaMessageDeserializationError extends Error {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly cause?: unknown;

  constructor(
    topic: string,
    partition: number,
    offset: string,
    reason: string,
    cause?: unknown,
  ) {
    super(
      `Unable to deserialize Kafka message ${topic}/${partition}/${offset}: ${reason}`,
    );
    this.name = 'KafkaMessageDeserializationError';
    this.topic = topic;
    this.partition = partition;
    this.offset = offset;
    this.cause = cause;
  }
}

export function parseKafkaMessageValue<T>(
  message: KafkaConsumerMessage,
  guard?: (value: unknown) => value is T,
): T {
  let parsed: unknown;

  try {
    parsed = JSON.parse(message.value);
  } catch (error) {
    throw new KafkaMessageDeserializationError(
      message.topic,
      message.partition,
      message.offset,
      'the payload is not valid JSON',
      error,
    );
  }

  if (guard !== undefined && !guard(parsed)) {
    throw new KafkaMessageDeserializationError(
      message.topic,
      message.partition,
      message.offset,
      'the JSON payload does not match the expected contract',
    );
  }

  return parsed as T;
}