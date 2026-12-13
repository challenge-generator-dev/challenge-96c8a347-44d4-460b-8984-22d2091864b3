import type { OrderRealtimeEvent } from '../models/order-realtime-event.model';

export type OrderUpdatesListener = (
  event: OrderRealtimeEvent,
) => void;

export type OrderUpdatesUnsubscribe = () => void;

/**
 * Puerto de suscripción para los adaptadores de entrada en tiempo real.
 *
 * Cada suscripción es independiente. La función devuelta debe ser
 * idempotente y liberar al suscriptor sin afectar a los demás consumidores.
 */
export abstract class OrderUpdatesStream {
  abstract subscribe(
    listener: OrderUpdatesListener,
  ): OrderUpdatesUnsubscribe;
}

export type OrderUpdatesStreamPort = OrderUpdatesStream;

export const ORDER_UPDATES_STREAM = OrderUpdatesStream;
export const ORDER_UPDATES_STREAM_PORT = OrderUpdatesStream;