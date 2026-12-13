// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  createKafkaProducerRecord,
  KafkaProducerPort,
  KafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import {
  isOrderEvent,
  KNOWN_ORDER_STATUSES,
  OrderEvent,
} from '../../domain/models/order-event.model';
import type { KafkaTopicConfig } from '../config/kafka.config';

export interface KafkaTopicConfigLike {
  readonly topic?: string;
  readonly topicName?: string;
  readonly orderEventsTopic?: string;
  readonly orderEventsTopicName?: string;
  readonly orderEvents?: string;
  readonly orderTopic?: string;
  readonly ordersTopic?: string;
  readonly ordersEventsTopic?: string;
  readonly eventsTopic?: string;
  readonly topics?: {
    readonly orderEvents?: string;
    readonly orders?: string;
    readonly events?: string;
    readonly orderEventsTopic?: string;
  };
}

export class InvalidOrderEventError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidOrderEventError';
  }
}

export class OrderEventPublishError extends Error {
  readonly eventId: string;
  readonly cause?: unknown;

  constructor(eventId: string, cause: unknown) {
    super(`No se pudo publicar el evento de orden ${eventId}.`);
    this.name = 'OrderEventPublishError';
    this.eventId = eventId;
    this.cause = cause;
  }
}

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

const PUBLISHABLE_STATUSES: ReadonlySet<string> = new Set<string>([
  ...KNOWN_ORDER_STATUSES,
  'CREATED',
]);

/**
 * Adaptador de salida que traduce un OrderEvent al contrato del producer
 * Kafka. La clave de partición es el orderId para conservar el orden de los
 * eventos de una misma orden.
 */
export class OrderEventPublisher {
  constructor(
    private readonly producer: KafkaProducerPort,
    private readonly config: KafkaTopicConfig | KafkaTopicConfigLike | string,
  ) {}

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  private assertPublishable(event: OrderEvent): void {
    throw new Error('TODO(reto): assertPublishable');
  }

  private resolveTopic(): string {
    throw new Error('TODO(reto): resolveTopic');
  }

  private async send(record: KafkaProducerRecord): Promise<void> {
    const producer = this.producer as unknown as {
      publish?: (kafkaRecord: KafkaProducerRecord) => Promise<void>;
      send?: (kafkaRecord: KafkaProducerRecord) => Promise<void>;
    };

    if (typeof producer.publish === 'function') {
      await producer.publish(record);
      return;
    }

    if (typeof producer.send === 'function') {
      await producer.send(record);
      return;
    }

    throw new Error('KafkaProducer no expone una operación de publicación.');
  }
}