import {
  KafkaOrderEventConsumer,
  type KafkaConsumerLike,
  type OrderEventDeadLetterLike,
  type OrderEventDeadLetterRecord,
  type OrderEventHandlerLike,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import type {
  KafkaConsumerMessage,
  KafkaConsumerMessageHandler,
  KafkaOffsetCommit,
} from '../domain/ports/kafka-consumer.port';
import type { OrderEvent } from '../domain/models/order-event.model';
import {
  InvalidOrderTransitionError,
  OrderStateProjector,
  type OrderRealtimePublisherLike,
  type OrderStateRepositoryLike,
} from '../application/order-state-projector';
import type { OrderState } from '../domain/models/order-state.model';

class FakeKafkaConsumer {
  private handler?: KafkaConsumerMessageHandler;
  readonly commits: KafkaOffsetCommit[] = [];

  constructor(private readonly lifecycle: string[]) {}

  async subscribe(handler: KafkaConsumerMessageHandler): Promise<void> {
    this.handler = handler;
  }

  async commitOffset(commit: KafkaOffsetCommit): Promise<void> {
    this.commits.push(commit);
    this.lifecycle.push('committed');
  }

  async deliver(message: KafkaConsumerMessage): Promise<void> {
    if (!this.handler) {
      throw new Error('The consumer did not subscribe a handler.');
    }

    await this.handler(message);
  }
}

class RecordingOrderEventHandler {
  readonly events: OrderEvent[] = [];

  constructor(
    private readonly lifecycle: string[],
    private readonly failure?: Error,
  ) {}

  async handle(event: OrderEvent): Promise<void> {
    this.lifecycle.push('handled');

    if (this.failure) {
      throw this.failure;
    }

    this.events.push(event);
  }
}

class RecordingDeadLetter {
  readonly records: OrderEventDeadLetterRecord[] = [];

  constructor(
    private readonly lifecycle: string[],
    private readonly failure?: Error,
  ) {}

  async publish(record: OrderEventDeadLetterRecord): Promise<void> {
    this.lifecycle.push('dead-letter');

    if (this.failure) {
      throw this.failure;
    }

    this.records.push(record);
  }
}

class InMemoryOrderStateRepository {
  private readonly states = new Map<string, OrderState>();
  readonly saved: OrderState[] = [];

  constructor(
    private readonly lifecycle: string[],
    initialState?: OrderState,
  ) {
    if (initialState) {
      this.states.set(initialState.orderId, initialState);
    }
  }

  async findByOrderId(orderId: string): Promise<OrderState | null> {
    return this.states.get(orderId) ?? null;
  }

  async save(state: OrderState): Promise<void> {
    this.saved.push(state);
    this.states.set(state.orderId, state);
    this.lifecycle.push('saved');
  }
}

class RecordingRealtimePublisher {
  readonly published: OrderState[] = [];

  constructor(private readonly lifecycle: string[]) {}

  async publish(state: OrderState): Promise<void> {
    this.published.push(state);
    this.lifecycle.push('published');
  }
}

function buildOrderEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'CONFIRMED',
    version: 1,
    occurredAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildKafkaMessage(value: string): KafkaConsumerMessage {
  return {
    topic: 'orders.events',
    partition: 0,
    offset: '42',
    key: 'o-1',
    value,
  };
}

function createConsumerHarness(
  options: { handlerFailure?: Error; deadLetterFailure?: Error } = {},
) {
  const lifecycle: string[] = [];
  const consumerDouble = new FakeKafkaConsumer(lifecycle);
  const handler = new RecordingOrderEventHandler(
    lifecycle,
    options.handlerFailure,
  );
  const deadLetter = new RecordingDeadLetter(
    lifecycle,
    options.deadLetterFailure,
  );
  const consumer = new KafkaOrderEventConsumer(
    consumerDouble as unknown as KafkaConsumerLike,
    handler as unknown as OrderEventHandlerLike,
    deadLetter as unknown as OrderEventDeadLetterLike,
    'orders.events',
  );

  return { consumer, consumerDouble, handler, deadLetter, lifecycle };
}

function buildOrderState(overrides: Partial<OrderState> = {}): OrderState {
  return {
    orderId: 'o-1',
    status: 'CREATED',
    version: 1,
    lastEventId: 'evt-0',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function createProjectorHarness(initialState?: OrderState) {
  const lifecycle: string[] = [];
  const repository = new InMemoryOrderStateRepository(lifecycle, initialState);
  const publisher = new RecordingRealtimePublisher(lifecycle);
  const projector = new OrderStateProjector(
    repository as unknown as OrderStateRepositoryLike,
    publisher as unknown as OrderRealtimePublisherLike,
  );

  return { projector, repository, publisher, lifecycle };
}

describe('KafkaOrderEventConsumer', () => {
  it('procesa un mensaje válido antes de confirmar el offset', async () => {
    const { consumer, consumerDouble, handler, lifecycle } =
      createConsumerHarness();
    await consumer.start();
    const event = buildOrderEvent();

    await consumerDouble.deliver(buildKafkaMessage(JSON.stringify(event)));

    expect(handler.events).toHaveLength(1);
    expect(handler.events[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'o-1',
    });
    expect(consumerDouble.commits).toHaveLength(1);
    expect(consumerDouble.commits[0]).toMatchObject({
      topic: 'orders.events',
      partition: 0,
    });
    expect(lifecycle.indexOf('handled')).toBeLessThan(
      lifecycle.indexOf('committed'),
    );
  });

  it('no confirma el offset cuando falla el procesamiento', async () => {
    const { consumer, consumerDouble, lifecycle } = createConsumerHarness({
      handlerFailure: new Error('projection failed'),
    });
    await consumer.start();

    await expect(
      consumerDouble.deliver(
        buildKafkaMessage(JSON.stringify(buildOrderEvent())),
      ),
    ).rejects.toThrow('projection failed');

    expect(lifecycle).toContain('handled');
    expect(consumerDouble.commits).toHaveLength(0);
  });

  it('deriva un payload inválido a dead-letter', async () => {
    const { consumer, consumerDouble, handler, deadLetter, lifecycle } =
      createConsumerHarness();
    await consumer.start();
    const invalidPayload = '{not-valid-json';

    await consumerDouble.deliver(buildKafkaMessage(invalidPayload));

    expect(handler.events).toHaveLength(0);
    expect(deadLetter.records).toHaveLength(1);
    expect(deadLetter.records[0].payload).toBe(invalidPayload);
    expect(deadLetter.records[0].reason.length).toBeGreaterThan(0);
    expect(consumerDouble.commits).toHaveLength(1);
    expect(lifecycle.indexOf('dead-letter')).toBeLessThan(
      lifecycle.indexOf('committed'),
    );
  });

  it('no confirma un payload inválido si falla dead-letter', async () => {
    const { consumer, consumerDouble, deadLetter, lifecycle } =
      createConsumerHarness({
        deadLetterFailure: new Error('dead-letter unavailable'),
      });
    await consumer.start();

    await expect(
      consumerDouble.deliver(buildKafkaMessage('{not-valid-json')),
    ).rejects.toThrow('dead-letter unavailable');

    expect(deadLetter.records).toHaveLength(0);
    expect(lifecycle).toContain('dead-letter');
    expect(consumerDouble.commits).toHaveLength(0);
  });
});

describe('OrderStateProjector', () => {
  it('crea el estado con OrderCreated', async () => {
    const { projector, repository, publisher, lifecycle } =
      createProjectorHarness();
    const event = buildOrderEvent({
      eventId: 'evt-created-1',
      status: 'OrderCreated',
      version: 1,
    });

    const state = await projector.apply(event);

    expect(state.orderId).toBe('o-1');
    expect(state.version).toBe(1);
    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0]).toEqual(state);
    expect(publisher.published).toHaveLength(1);
    expect(publisher.published[0]).toEqual(state);
    expect(lifecycle.indexOf('saved')).toBeLessThan(
      lifecycle.indexOf('published'),
    );
  });

  it('aplica una transición válida y publica el nuevo estado', async () => {
    const existing = buildOrderState({
      status: 'CREATED',
      version: 1,
      lastEventId: 'evt-1',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const event = buildOrderEvent({
      eventId: 'evt-2',
      status: 'SHIPPED',
      version: 2,
    });

    const state = await projector.apply(event);

    expect(state.status).toBe('SHIPPED');
    expect(state.version).toBeGreaterThan(1);
    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0].status).toBe('SHIPPED');
    expect(publisher.published).toHaveLength(1);
    expect(publisher.published[0]).toEqual(state);
  });

  it('no repite efectos para un eventId duplicado', async () => {
    const existing = buildOrderState({
      status: 'SHIPPED',
      version: 2,
      lastEventId: 'evt-dup',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const duplicate = buildOrderEvent({
      eventId: 'evt-dup',
      status: 'DELIVERED',
      version: 3,
    });

    const state = await projector.apply(duplicate);

    expect(state).toEqual(existing);
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });

  it('rechaza una transición inválida sin persistir', async () => {
    const existing = buildOrderState({
      status: 'CANCELLED',
      version: 2,
      lastEventId: 'evt-2',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const event = buildOrderEvent({
      eventId: 'evt-3',
      status: 'SHIPPED',
      version: 3,
    });

    await expect(projector.apply(event)).rejects.toBeInstanceOf(
      InvalidOrderTransitionError,
    );
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });

  it('ignora un evento con versión anterior', async () => {
    const existing = buildOrderState({
      status: 'CONFIRMED',
      version: 5,
      lastEventId: 'evt-5',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const stale = buildOrderEvent({
      eventId: 'evt-4',
      status: 'SHIPPED',
      version: 4,
    });

    const state = await projector.apply(stale);

    expect(state).toEqual(existing);
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });
});