// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderRealtimeEvent } from '../domain/models/order-realtime-event.model';

export type OrderRealtimeSubscriber = (change: OrderRealtimeEvent) => void;

export type OrderRealtimeUnsubscribe = () => void;

/**
 * Hub de aplicación que difunde cambios de órdenes a suscriptores en memoria.
 * No conoce HTTP ni Kafka: solo mantiene suscripciones y entrega eventos.
 */
export class OrderRealtimeHub {
  private readonly subscribers = new Set<OrderRealtimeSubscriber>();

  publish(change: OrderRealtimeEvent): void {
    throw new Error('TODO(reto): publish');
  }

  subscribe(subscriber: OrderRealtimeSubscriber): OrderRealtimeUnsubscribe {
    throw new Error('TODO(reto): subscribe');
  }
}