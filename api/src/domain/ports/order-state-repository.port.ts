import type { OrderState } from '../models/order-state.model';

export type OrderStateSaveStatus =
  | 'saved'
  | 'duplicate'
  | 'version-conflict';

export interface OrderStateSaveOptions {
  readonly expectedVersion?: number | null;
  readonly eventId?: string;
}

export interface OrderStateSaveResult {
  readonly status: OrderStateSaveStatus;
  readonly state?: OrderState;
  readonly eventId?: string;
}

/**
 * Puerto de persistencia del estado proyectado.
 *
 * La implementación debe hacer atómicas la comprobación de versión y la
 * escritura. Cuando se informa expectedVersion, null representa la creación
 * inicial y cualquier otro valor exige que la versión persistida coincida.
 * El eventId permite reconocer reintentos y evita aplicar dos veces un evento.
 */
export abstract class OrderStateRepository {
  abstract findByOrderId(
    orderId: string,
  ): Promise<OrderState | null | undefined>;

  abstract findAll(): Promise<OrderState[]>;

  abstract save(
    state: OrderState,
    options?: OrderStateSaveOptions,
  ): Promise<unknown>;

  /**
   * Operación atómica opcional para adaptadores que puedan ofrecerla.
   * Debe devolver version-conflict si expectedVersion no coincide y
   * duplicate si eventId ya fue procesado.
   */
  saveAtomically?(
    state: OrderState,
    expectedVersion: number | null,
    eventId: string,
  ): Promise<OrderStateSaveResult>;

  /** Variante booleana compatible con repositorios compare-and-set. */
  saveIfVersionMatches?(
    state: OrderState,
    expectedVersion: number | null,
    eventId?: string,
  ): Promise<boolean>;

  hasProcessedEvent?(eventId: string): Promise<boolean>;

  findByEventId?(
    eventId: string,
  ): Promise<OrderState | null | undefined>;
}

export type OrderStateRepositoryPort = OrderStateRepository;

export const ORDER_STATE_REPOSITORY = OrderStateRepository;
export const ORDER_STATE_REPOSITORY_PORT = OrderStateRepository;