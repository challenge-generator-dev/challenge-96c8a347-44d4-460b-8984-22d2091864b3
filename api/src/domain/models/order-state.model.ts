export interface OrderState {
  readonly orderId: string;
  readonly status: string;
  readonly version: number;
  readonly lastEventId: string;
  readonly updatedAt: string;
  readonly note?: string;
}

export type OrderStateSnapshot = Readonly<OrderState>;

export interface OrderStateInput {
  orderId: string;
  status: string;
  version: number;
  lastEventId: string;
  updatedAt: string;
  note?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isOrderState(value: unknown): value is OrderState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredString(value.orderId) &&
    isRequiredString(value.status) &&
    isValidVersion(value.version) &&
    isRequiredString(value.lastEventId) &&
    isRequiredString(value.updatedAt) &&
    (value.note === undefined || typeof value.note === 'string')
  );
}

export function createOrderState(input: OrderStateInput): OrderState {
  if (!isOrderState(input)) {
    throw new TypeError('The supplied value is not a valid order state.');
  }

  return Object.freeze({
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    version: input.version,
    lastEventId: input.lastEventId.trim(),
    updatedAt: input.updatedAt.trim(),
    ...(input.note !== undefined ? { note: input.note } : {}),
  });
}

export function hasSameVersion(
  left: Pick<OrderState, 'orderId' | 'version'>,
  right: Pick<OrderState, 'orderId' | 'version'>,
): boolean {
  return left.orderId === right.orderId && left.version === right.version;
}