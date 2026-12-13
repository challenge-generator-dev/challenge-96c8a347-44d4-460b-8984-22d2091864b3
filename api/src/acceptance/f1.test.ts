import { OrderEvent } from '../domain/models/order-event.model';
import { KafkaProducerRecord } from '../domain/ports/kafka-producer.port';
import {
  InvalidOrderEventError,
  OrderEventPublishError,
  OrderEventPublisher,
} from '../infrastructure/kafka/order-event-publisher';

const TOPIC = 'orders.events';

class RecordingProducer {
  readonly records: KafkaProducerRecord[] = [];

  constructor(private readonly failure?: unknown) {}

  async publish(record: KafkaProducerRecord): Promise<void> {
    if (this.failure !== undefined) {
      throw this.failure;
    }

    this.records.push(record);
  }
}

function buildEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'PENDING',
    version: 1,
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderEventPublisher', () => {
  it('publica un evento válido con la clave de la orden', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = buildEvent();

    await publisher.publish(event);

    expect(producer.records).toHaveLength(1);
    const record = producer.records[0];
    expect(record.topic).toBe(TOPIC);
    expect(record.key).toBe('o-1');

    const payload = JSON.parse(record.value) as OrderEvent;
    expect(payload.eventId).toBe('evt-1');
    expect(payload.orderId).toBe('o-1');
    expect(payload.status).toBe('PENDING');
    expect(payload.version).toBe(1);
  });

  it('rechaza un evento sin orderId', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = {
      eventId: 'evt-2',
      status: 'PENDING',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    } as unknown as OrderEvent;

    await expect(publisher.publish(event)).rejects.toBeInstanceOf(
      InvalidOrderEventError,
    );
    expect(producer.records).toHaveLength(0);
  });

  it('rechaza un tipo de evento no soportado', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = buildEvent({ status: 'INVENTORY_ADJUSTED' });

    await expect(publisher.publish(event)).rejects.toBeInstanceOf(
      InvalidOrderEventError,
    );
    expect(producer.records).toHaveLength(0);
  });

  it('encapsula la indisponibilidad del broker', async () => {
    const cause = new Error('Broker no disponible');
    const producer = new RecordingProducer(cause);
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });

    const error = await publisher
      .publish(buildEvent())
      .then(() => undefined, (reason: unknown) => reason);

    expect(error).toBeInstanceOf(OrderEventPublishError);
    expect((error as OrderEventPublishError).cause).toBe(cause);
    expect(producer.records).toHaveLength(0);
  });
});