export interface KafkaProducerRecord {
  readonly topic: string;
  readonly key: string;
  readonly value: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly timestamp?: string;
}

export type KafkaProducerMessage = KafkaProducerRecord;

export interface KafkaProducerRecordInput {
  topic: string;
  key: string;
  payload: unknown;
  headers?: Readonly<Record<string, string>>;
  timestamp?: string;
}

export abstract class KafkaProducerPort {
  abstract publish(record: KafkaProducerRecord): Promise<void>;
}

export const KAFKA_PRODUCER = KafkaProducerPort;
export const KAFKA_PRODUCER_PORT = KafkaProducerPort;

export function createKafkaProducerRecord(
  input: KafkaProducerRecordInput,
): KafkaProducerRecord {
  if (!input.topic.trim() || !input.key.trim()) {
    throw new TypeError('A Kafka record requires a topic and a partition key.');
  }

  const serializedPayload = JSON.stringify(input.payload);

  if (serializedPayload === undefined) {
    throw new TypeError('The Kafka record payload is not serializable.');
  }

  return Object.freeze({
    topic: input.topic.trim(),
    key: input.key.trim(),
    value: serializedPayload,
    ...(input.headers !== undefined
      ? { headers: Object.freeze({ ...input.headers }) }
      : {}),
    ...(input.timestamp !== undefined
      ? { timestamp: input.timestamp }
      : {}),
  });
}