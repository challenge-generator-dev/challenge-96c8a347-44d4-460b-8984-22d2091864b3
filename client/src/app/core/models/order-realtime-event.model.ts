import {
  isNonEmptyString,
  isOptionalString,
  isValidTimestamp,
  isValidVersion,
} from './order-view.model';
import type { OrderView } from './order-view.model';

export interface OrderRealtimeEvent {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  updatedAt: string;
  note?: string;
}

export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  occurredAt: string;
  note?: string;
}

export interface PublishOrderEventRequest {
  orderId: string;
  status: string;
  eventId?: string;
  version?: number;
  occurredAt?: string;
  note?: string;
}

export function isOrderRealtimeEvent(value: unknown): value is OrderRealtimeEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['eventId']) &&
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    isValidVersion(value['version']) &&
    isValidTimestamp(value['updatedAt']) &&
    isOptionalString(value['note'])
  );
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['eventId']) &&
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    isValidVersion(value['version']) &&
    isValidTimestamp(value['occurredAt']) &&
    isOptionalString(value['note'])
  );
}

export function isPublishOrderEventRequest(
  value: unknown,
): value is PublishOrderEventRequest {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidEventId =
    value['eventId'] === undefined || isNonEmptyString(value['eventId']);
  const hasValidVersion =
    value['version'] === undefined || isValidVersion(value['version']);
  const hasValidOccurredAt =
    value['occurredAt'] === undefined || isValidTimestamp(value['occurredAt']);

  return (
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    hasValidEventId &&
    hasValidVersion &&
    hasValidOccurredAt &&
    isOptionalString(value['note'])
  );
}

/**
 * Convierte un evento SSE en el estado visible sin perder el identificador
 * del último evento aplicado a la orden.
 */
export function realtimeEventToOrderView(event: OrderRealtimeEvent): OrderView {
  return {
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    lastEventId: event.eventId,
    updatedAt: event.updatedAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}