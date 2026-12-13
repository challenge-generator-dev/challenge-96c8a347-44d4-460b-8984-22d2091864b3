// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  isOrderEvent,
  OrderEvent,
} from '../../domain/models/order-event.model';
import {
  KafkaConsumerMessage,
  KafkaConsumerMessageHandler,
  KafkaConsumerPort,
  parseKafkaMessageValue,
} from '../../domain/ports/kafka-consumer.port';
import { OrderEventHandler } from '../../domain/ports/order-event-handler.port';
import type { OrderEventDeadLetter } from '../../domain/ports/order-event-dead-letter.port';
import type { KafkaTopicConfig } from '../config/kafka.config';

export interface KafkaConsumerLike {
  subscribe?: (handler: KafkaConsumerMessageHandler) => Promise<void>;
  subscribeToTopic?: (
    subscription: { topic: string; fromBeginning?: boolean },
    handler: KafkaConsumerMessageHandler,
  ) => Promise<void>;
  commitOffset?: (commit: {
    topic: string;
    partition: number;
    offset: string;
  }) => Promise<void>;
  commit?: (commit: {
    topic: string;
    partition: number;
    offset: string;
  }) => Promise<void>;
  disconnect?: () => Promise<void>;
  stop?: () => Promise<void>;
  unsubscribe?: () => Promise<void>;
}

export interface OrderEventHandlerLike {
  handle?: (event: OrderEvent) => Promise<void>;
  handleEvent?: (event: OrderEvent) => Promise<void>;
}

export interface OrderEventDeadLetterRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly payload: string;
  readonly value: string;
  readonly reason: string;
  readonly error?: unknown;
}

export interface OrderEventDeadLetterLike {
  publish?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  send?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  write?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  deadLetter?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  handle?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  emit?: (record: OrderEventDeadLetterRecord) => Promise<void>;
}

export interface KafkaConsumerConfigLike {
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

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

/**
 * Adaptador de entrada que suscribe el topic de órdenes y entrega cada evento
 * al puerto de aplicación. El offset solo se confirma cuando el handler o el
 * dead-letter terminaron correctamente.
 */
export class KafkaOrderEventConsumer {
  private started = false;

  constructor(
    private readonly consumer: KafkaConsumerPort | KafkaConsumerLike,
    private readonly handler: OrderEventHandler | OrderEventHandlerLike,
    private readonly deadLetter:
      | OrderEventDeadLetter
      | OrderEventDeadLetterLike,
    private readonly config:
      | KafkaTopicConfig
      | KafkaConsumerConfigLike
      | string = {},
  ) {}

  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  async handleMessage(message: KafkaConsumerMessage): Promise<void> {
    throw new Error('TODO(reto): handleMessage');
  }

  private async dispatchEvent(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): dispatchEvent');
  }

  private async commit(message: KafkaConsumerMessage): Promise<void> {
    throw new Error('TODO(reto): commit');
  }

  private async routeToDeadLetter(
    message: KafkaConsumerMessage,
    reason: string,
    cause: unknown,
  ): Promise<void> {
    throw new Error('TODO(reto): routeToDeadLetter');
  }

  private resolveTopic(): string {
    throw new Error('TODO(reto): resolveTopic');
  }
}