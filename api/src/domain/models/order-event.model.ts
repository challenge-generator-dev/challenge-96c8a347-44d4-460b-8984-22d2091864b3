export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];
export type OrderStatus = string;

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
  readonly note?: string;
}

export type OrderEventInput = OrderEvent;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalNote(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function isValidVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredString(value.eventId) &&
    isRequiredString(value.orderId) &&
    isRequiredString(value.status) &&
    isValidVersion(value.version) &&
    isRequiredString(value.occurredAt) &&
    isOptionalNote(value.note)
  );
}

export function createOrderEvent(input: OrderEventInput): OrderEvent {
  if (!isOrderEvent(input)) {
    throw new TypeError('The supplied value is not a valid order event.');
  }

  return Object.freeze({
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    version: input.version,
    occurredAt: input.occurredAt.trim(),
    ...(input.note !== undefined ? { note: input.note } : {}),
  });
}