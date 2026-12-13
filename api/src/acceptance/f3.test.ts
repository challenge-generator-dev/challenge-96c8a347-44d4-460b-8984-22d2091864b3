import { OrderRealtimeHub } from '../application/order-realtime-hub';
import type { OrderRealtimeEvent } from '../domain/models/order-realtime-event.model';

function buildRealtimeEvent(
  overrides: Partial<OrderRealtimeEvent> = {},
): OrderRealtimeEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'SHIPPED',
    version: 2,
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderRealtimeHub', () => {
  it('difunde un cambio a todos los suscriptores activos', () => {
    const hub = new OrderRealtimeHub();
    const first = jest.fn();
    const second = jest.fn();
    hub.subscribe(first);
    hub.subscribe(second);
    const change = buildRealtimeEvent();

    hub.publish(change);

    expect(first).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledWith(change);
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith(change);
  });

  it('detiene la entrega tras cancelar una suscripción', () => {
    const hub = new OrderRealtimeHub();
    const cancelled = jest.fn();
    const active = jest.fn();
    const cancel = hub.subscribe(cancelled);
    hub.subscribe(active);
    const change = buildRealtimeEvent();

    cancel();
    hub.publish(change);

    expect(cancelled).not.toHaveBeenCalled();
    expect(active).toHaveBeenCalledTimes(1);
    expect(active).toHaveBeenCalledWith(change);
  });

  it('aísla a un suscriptor que falla', () => {
    const hub = new OrderRealtimeHub();
    const received: OrderRealtimeEvent[] = [];
    const failing = jest.fn(() => {
      throw new Error('subscriber unavailable');
    });
    const healthy = jest.fn((change: OrderRealtimeEvent) => {
      received.push(change);
    });
    hub.subscribe(failing);
    hub.subscribe(healthy);
    const firstChange = buildRealtimeEvent();

    expect(() => hub.publish(firstChange)).not.toThrow();

    expect(failing).toHaveBeenCalledTimes(1);
    expect(healthy).toHaveBeenCalledWith(firstChange);

    const secondChange = buildRealtimeEvent({ eventId: 'evt-2', version: 3 });
    hub.publish(secondChange);

    expect(failing).toHaveBeenCalledTimes(1);
    expect(healthy).toHaveBeenCalledTimes(2);
    expect(received).toEqual([firstChange, secondChange]);
  });

  it('publicar sin suscriptores es una operación vacía', () => {
    const hub = new OrderRealtimeHub();

    expect(() => hub.publish(buildRealtimeEvent())).not.toThrow();
  });
});