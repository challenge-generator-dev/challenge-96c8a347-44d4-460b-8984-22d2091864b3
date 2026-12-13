// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  isOrderEvent,
  OrderEvent,
} from '../domain/models/order-event.model';
import {
  createOrderState,
  OrderState,
} from '../domain/models/order-state.model';
import type { OrderStateRepository } from '../domain/ports/order-state-repository.port';
import type { OrderRealtimePublisher } from '../domain/ports/order-realtime-publisher.port';

export class InvalidOrderTransitionError extends Error {
  readonly orderId: string;
  readonly fromStatus: string;
  readonly toStatus: string;

  constructor(orderId: string, fromStatus: string, toStatus: string) {
    super(
      `Transición de orden inválida para ${orderId}: ${fromStatus} -> ${toStatus}.`,
    );
    this.name = 'InvalidOrderTransitionError';
    this.orderId = orderId;
    this.fromStatus = fromStatus;
    this.toStatus = toStatus;
  }
}

export interface OrderStateRepositoryLike {
  findByOrderId?: (
    orderId: string,
  ) => Promise<OrderState | null | undefined>;
  getByOrderId?: (orderId: string) => Promise<OrderState | null | undefined>;
  findById?: (orderId: string) => Promise<OrderState | null | undefined>;
  findOne?: (orderId: string) => Promise<OrderState | null | undefined>;
  get?: (orderId: string) => Promise<OrderState | null | undefined>;
  find?: (orderId: string) => Promise<OrderState | null | undefined>;
  save?: (state: OrderState) => Promise<unknown>;
  saveState?: (state: OrderState) => Promise<unknown>;
  upsert?: (state: OrderState) => Promise<unknown>;
  store?: (state: OrderState) => Promise<unknown>;
  persist?: (state: OrderState) => Promise<unknown>;
  set?: (state: OrderState) => Promise<unknown>;
  update?: (state: OrderState) => Promise<unknown>;
}

export interface OrderRealtimePublisherLike {
  publish?: (state: OrderState) => Promise<void>;
  publishState?: (state: OrderState) => Promise<void>;
  emit?: (state: OrderState) => Promise<void>;
  broadcast?: (state: OrderState) => Promise<void>;
  send?: (state: OrderState) => Promise<void>;
  notify?: (state: OrderState) => Promise<void>;
}

const INITIAL_STATUSES: ReadonlySet<string> = new Set([
  'CREATED',
  'PENDING',
  'CONFIRMED',
  'PREPARING',
]);

const ALLOWED_TRANSITIONS: Readonly<Record<string, readonly string[]>> = {
  CREATED: ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'CANCELLED'],
  PENDING: ['CONFIRMED', 'PREPARING', 'SHIPPED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'SHIPPED', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

/**
 * Caso de uso que proyecta eventos de órdenes al estado vigente. La
 * idempotencia se apoya en el eventId ya registrado y en la versión monótona
 * de cada orden; los efectos se ejecutan únicamente tras persistir.
 */
export class OrderStateProjector {
  constructor(
    private readonly repository:
      | OrderStateRepository
      | OrderStateRepositoryLike,
    private readonly realtimePublisher:
      | OrderRealtimePublisher
      | OrderRealtimePublisherLike,
  ) {}

  async apply(event: OrderEvent): Promise<OrderState> {
    throw new Error('TODO(reto): apply');
  }

  private isTransitionAllowed(fromStatus: string, toStatus: string): boolean {
    throw new Error('TODO(reto): isTransitionAllowed');
  }

  private async findState(orderId: string): Promise<OrderState | undefined> {
    throw new Error('TODO(reto): findState');
  }

  private normalizeState(result: unknown): OrderState | undefined {
    throw new Error('TODO(reto): normalizeState');
  }

  private async saveState(state: OrderState): Promise<void> {
    throw new Error('TODO(reto): saveState');
  }

  private async publishState(state: OrderState): Promise<void> {
    throw new Error('TODO(reto): publishState');
  }
}