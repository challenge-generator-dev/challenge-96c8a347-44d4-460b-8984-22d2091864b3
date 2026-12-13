import type { OrderState } from './order-state.model';

export interface OrderRealtimeEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly version: number;
  readonly updatedAt: string;
  readonly note?: string;
}

export type OrderRealtimeEventPayload = Readonly<OrderRealtimeEvent>;

export interface OrderRealtimeEventInput {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  updatedAt: string;
  note?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderRealtimeEvent(
  value: unknown,
): value is OrderRealtimeEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredString(value.eventId) &&
    isRequiredString(value.orderId) &&
    isRequiredString(value.status) &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    value.version >= 0 &&
    isRequiredString(value.updatedAt) &&
    (value.note === undefined || typeof value.note === 'string')
  );
}

export function createOrderRealtimeEvent(
  input: OrderRealtimeEventInput,
): OrderRealtimeEvent {
  if (!isOrderRealtimeEvent(input)) {
    throw new TypeError('The supplied value is not a valid realtime event.');
  }

  return Object.freeze({
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    version: input.version,
    updatedAt: input.updatedAt.trim(),
    ...(input.note !== undefined ? { note: input.note } : {}),
  });
}

export function toOrderRealtimeEvent(
  state: OrderState,
): OrderRealtimeEvent {
  return createOrderRealtimeEvent({
    eventId: state.lastEventId,
    orderId: state.orderId,
    status: state.status,
    version: state.version,
    updatedAt: state.updatedAt,
    ...(state.note !== undefined ? { note: state.note } : {}),
  });
}