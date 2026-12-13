/**
 * Representa el último estado conocido de una orden.
 * El alias OrderState mantiene alineado el modelo de vista con el contrato REST.
 */
export interface OrderView {
  orderId: string;
  status: string;
  version: number;
  lastEventId: string;
  updatedAt: string;
  note?: string;
}

export type OrderState = OrderView;

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isValidTimestamp(value: unknown): value is string {
  return isNonEmptyString(value) && !Number.isNaN(Date.parse(value));
}

export function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

export function isOrderView(value: unknown): value is OrderView {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    isValidVersion(value['version']) &&
    isNonEmptyString(value['lastEventId']) &&
    isValidTimestamp(value['updatedAt']) &&
    isOptionalString(value['note'])
  );
}

export function isOrderViewArray(value: unknown): value is OrderView[] {
  return Array.isArray(value) && value.every((item: unknown) => isOrderView(item));
}

export function copyOrderView(order: OrderView): OrderView {
  return {
    orderId: order.orderId,
    status: order.status,
    version: order.version,
    lastEventId: order.lastEventId,
    updatedAt: order.updatedAt,
    ...(order.note !== undefined ? { note: order.note } : {}),
  };
}

export function isNewerOrderVersion(
  current: OrderView | undefined,
  candidate: OrderView,
): boolean {
  if (current === undefined || current.orderId !== candidate.orderId) {
    return true;
  }

  return candidate.version > current.version;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}