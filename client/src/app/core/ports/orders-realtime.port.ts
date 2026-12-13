import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { OrderView } from '../models/order-view.model';
import type {
  OrderEvent,
  OrderRealtimeEvent,
  PublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import { HttpOrdersRealtimeAdapter } from '../services/http-orders-realtime.adapter';

/**
 * Contrato de acceso del navegador a las órdenes.
 * Los consumidores dependen de este puerto y no de fetch o EventSource.
 */
@Injectable({
  providedIn: 'root',
  useFactory: () => inject(HttpOrdersRealtimeAdapter),
})
export abstract class OrdersRealtimePort {
  abstract publishOrderEvent(
    request: PublishOrderEventRequest,
  ): Observable<OrderEvent>;

  abstract listOrderStates(): Observable<OrderView[]>;

  abstract getOrderState(orderId: string): Observable<OrderView>;

  abstract streamOrderUpdates(): Observable<OrderRealtimeEvent>;
}

export const ORDERS_REALTIME_PORT = new InjectionToken<OrdersRealtimePort>(
  'ORDERS_REALTIME_PORT',
  {
    providedIn: 'root',
    factory: () => inject(OrdersRealtimePort),
  },
);