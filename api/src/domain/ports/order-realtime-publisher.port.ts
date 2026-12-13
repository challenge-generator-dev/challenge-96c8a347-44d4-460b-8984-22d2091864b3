import type { OrderState } from '../models/order-state.model';

/**
 * Puerto de salida hacia el mecanismo de difusión en tiempo real.
 *
 * Recibe exclusivamente estados que ya fueron persistidos. La publicación
 * no forma parte de la transacción del repositorio: si el adaptador falla,
 * el estado sigue siendo la fuente de verdad y puede recuperarse por HTTP.
 */
export abstract class OrderRealtimePublisher {
  abstract publish(state: OrderState): Promise<void> | void;
}

export type OrderRealtimePublisherPort = OrderRealtimePublisher;

export const ORDER_REALTIME_PUBLISHER = OrderRealtimePublisher;
export const ORDER_REALTIME_PUBLISHER_PORT = OrderRealtimePublisher;