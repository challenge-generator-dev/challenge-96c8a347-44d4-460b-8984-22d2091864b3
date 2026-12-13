import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  buildOrderApiUrl,
  ORDERS_API_URL,
  ORDER_UPDATES_STREAM_URL,
} from '../config/api-base-url';
import {
  copyOrderView,
  isNonEmptyString,
  isOrderView,
  isOrderViewArray,
} from '../models/order-view.model';
import type { OrderView } from '../models/order-view.model';
import {
  isOrderEvent,
  isOrderRealtimeEvent,
  isPublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import type {
  OrderEvent,
  OrderRealtimeEvent,
  PublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import type { OrdersRealtimePort } from '../ports/orders-realtime.port';

type HttpMethod = 'GET' | 'POST';

export class OrdersRealtimeApiError extends Error {
  override readonly name = 'OrdersRealtimeApiError';

  constructor(
    message: string,
    readonly httpStatus?: number,
  ) {
    super(message);
  }
}

/**
 * Adaptador de infraestructura del navegador: REST mediante fetch y
 * actualizaciones SSE mediante EventSource. Ningún payload se emite sin validar.
 */
@Injectable({ providedIn: 'root' })
export class HttpOrdersRealtimeAdapter implements OrdersRealtimePort {
  publishOrderEvent(
    request: PublishOrderEventRequest,
  ): Observable<OrderEvent> {
    if (!isPublishOrderEventRequest(request)) {
      return throwError(
        () => new OrdersRealtimeApiError('The order event request is invalid.'),
      );
    }

    const payload: PublishOrderEventRequest = {
      orderId: request.orderId.trim(),
      status: request.status.trim(),
      ...(request.eventId !== undefined
        ? { eventId: request.eventId.trim() }
        : {}),
      ...(request.version !== undefined ? { version: request.version } : {}),
      ...(request.occurredAt !== undefined
        ? { occurredAt: request.occurredAt }
        : {}),
      ...(request.note !== undefined ? { note: request.note } : {}),
    };

    return this.requestJson('POST', ORDERS_API_URL, payload).pipe(
      map((response: unknown) => {
        if (!isOrderEvent(response)) {
          throw invalidPayloadError('order event');
        }

        return copyOrderEvent(response);
      }),
    );
  }

  listOrderStates(): Observable<OrderView[]> {
    return this.requestJson('GET', ORDERS_API_URL).pipe(
      map((response: unknown) => {
        if (!isOrderViewArray(response)) {
          throw invalidPayloadError('order snapshot');
        }

        return response.map((order: OrderView) => copyOrderView(order));
      }),
    );
  }

  getOrderState(orderId: string): Observable<OrderView> {
    if (!isNonEmptyString(orderId)) {
      return throwError(
        () => new OrdersRealtimeApiError('A non-empty orderId is required.'),
      );
    }

    return this.requestJson('GET', buildOrderApiUrl(orderId)).pipe(
      map((response: unknown) => {
        if (!isOrderView(response)) {
          throw invalidPayloadError('order state');
        }

        return copyOrderView(response);
      }),
    );
  }

  streamOrderUpdates(): Observable<OrderRealtimeEvent> {
    return new Observable<OrderRealtimeEvent>((subscriber) => {
      const eventSource = new EventSource(ORDER_UPDATES_STREAM_URL);
      const eventNames = [
        'message',
        'order',
        'order-update',
        'order-updated',
        'order-event',
        'order-state',
      ] as const;
      let active = true;

      const handleEvent = (event: Event): void => {
        if (!active) {
          return;
        }

        const messageEvent = event as MessageEvent<unknown>;

        if (typeof messageEvent.data !== 'string') {
          console.warn('[OrdersRealtime] Ignored an SSE event without text data.');
          return;
        }

        let payload: unknown;

        try {
          payload = JSON.parse(messageEvent.data) as unknown;
        } catch {
          console.warn('[OrdersRealtime] Ignored an SSE event with malformed JSON.');
          return;
        }

        if (!isOrderRealtimeEvent(payload)) {
          console.warn('[OrdersRealtime] Ignored an SSE event with an invalid payload.');
          return;
        }

        subscriber.next(copyRealtimeEvent(payload));
      };

      const handleError = (): void => {
        if (!active) {
          return;
        }

        active = false;
        eventSource.close();
        subscriber.error(
          new OrdersRealtimeApiError(
            'The realtime connection was interrupted. Retry to rebuild the subscription.',
          ),
        );
      };

      for (const eventName of eventNames) {
        eventSource.addEventListener(eventName, handleEvent);
      }

      eventSource.onerror = handleError;

      return () => {
        active = false;
        eventSource.onerror = null;

        for (const eventName of eventNames) {
          eventSource.removeEventListener(eventName, handleEvent);
        }

        eventSource.close();
      };
    });
  }

  private requestJson(
    method: HttpMethod,
    url: string,
    body?: unknown,
  ): Observable<unknown> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    const requestInit: RequestInit = {
      method,
      headers,
      cache: 'no-store',
      credentials: 'omit',
    };

    if (body !== undefined) {
      try {
        requestInit.body = JSON.stringify(body);
        headers['Content-Type'] = 'application/json';
      } catch {
        return throwError(
          () => new OrdersRealtimeApiError('The request body could not be serialized.'),
        );
      }
    }

    return new Observable<unknown>((subscriber) => {
      const abortController = new AbortController();
      requestInit.signal = abortController.signal;

      fetch(url, requestInit)
        .then(async (response: Response) => {
          const rawBody = await response.text();
          let payload: unknown;

          if (rawBody.trim().length > 0) {
            try {
              payload = JSON.parse(rawBody) as unknown;
            } catch {
              throw new OrdersRealtimeApiError(
                'The orders API returned malformed JSON.',
                response.status,
              );
            }
          }

          if (!response.ok) {
            throw new OrdersRealtimeApiError(
              buildHttpErrorMessage(response.status, payload),
              response.status,
            );
          }

          if (payload === undefined) {
            throw new OrdersRealtimeApiError(
              'The orders API returned an empty response.',
              response.status,
            );
          }

          subscriber.next(payload);
          subscriber.complete();
        })
        .catch((error: unknown) => {
          if (abortController.signal.aborted) {
            return;
          }

          subscriber.error(normalizeAdapterError(error));
        });

      return () => abortController.abort();
    });
  }
}

function invalidPayloadError(resource: string): OrdersRealtimeApiError {
  return new OrdersRealtimeApiError(
    'The orders API returned an invalid ' + resource + ' payload.',
  );
}

function copyOrderEvent(event: OrderEvent): OrderEvent {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    occurredAt: event.occurredAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function copyRealtimeEvent(event: OrderRealtimeEvent): OrderRealtimeEvent {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    updatedAt: event.updatedAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function buildHttpErrorMessage(status: number, payload: unknown): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;

    if (typeof message === 'string' && message.trim().length > 0) {
      return 'Orders API request failed (HTTP ' + status + '): ' + message;
    }
  }

  return 'Orders API request failed with HTTP ' + status + '.';
}

function normalizeAdapterError(error: unknown): OrdersRealtimeApiError {
  if (error instanceof OrdersRealtimeApiError) {
    return error;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return new OrdersRealtimeApiError(error.message);
  }

  return new OrdersRealtimeApiError(
    'An unexpected error occurred while communicating with the orders API.',
  );
}