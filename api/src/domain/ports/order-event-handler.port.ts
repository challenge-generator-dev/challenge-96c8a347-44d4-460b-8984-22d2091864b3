import type { OrderEvent } from '../models/order-event.model';

export abstract class OrderEventHandler {
  abstract handle(event: OrderEvent): Promise<void>;
}

export type OrderEventHandlerPort = OrderEventHandler;
export const OrderEventHandlerPort = OrderEventHandler;

export const ORDER_EVENT_HANDLER = OrderEventHandler;
export const ORDER_EVENT_HANDLER_PORT = OrderEventHandler;

export type OrderEventHandlerFunction = (
  event: OrderEvent,
) => Promise<void>;