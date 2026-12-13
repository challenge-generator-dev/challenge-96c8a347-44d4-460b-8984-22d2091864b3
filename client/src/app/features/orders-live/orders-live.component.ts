// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';

import {
  isOrderRealtimeEvent,
  realtimeEventToOrderView,
  type OrderRealtimeEvent,
} from '../../core/models/order-realtime-event.model';
import {
  copyOrderView,
  isNewerOrderVersion,
  isOrderViewArray,
  type OrderView,
} from '../../core/models/order-view.model';
import {
  ORDERS_REALTIME_PORT,
  type OrdersRealtimePort,
} from '../../core/ports/orders-realtime.port';
import { OrderCardComponent } from '../../shared/components/order-card.component';

export type OrdersConnectionState = 'connecting' | 'live' | 'error';

const INVALID_EVENT_NOTICE =
  'Evento en tiempo real inválido; se conserva el último estado válido.';
const INVALID_SNAPSHOT_MESSAGE =
  'El snapshot recibido no es válido; se conserva el último estado disponible.';
const SNAPSHOT_ERROR_MESSAGE =
  'No se pudo cargar el estado de las órdenes. Intenta nuevamente.';
const STREAM_ERROR_MESSAGE =
  'No se pudo mantener la conexión en tiempo real. Intenta nuevamente.';

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [OrderCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" data-testid="orders-live">
      <header class="orders-live__header">
        <h2>Órdenes en tiempo real</h2>
        <p
          class="orders-live__connection"
          data-testid="connection-state"
          [attr.data-state]="connectionState()"
        >
          @switch (connectionState()) {
            @case ('connecting') {
              <span>Conectando con el stream de órdenes…</span>
            }
            @case ('live') {
              <span>Conexión en tiempo real activa</span>
            }
            @case ('error') {
              <span>Conexión en tiempo real interrumpida</span>
            }
          }
        </p>
      </header>

      @if (errorMessage(); as message) {
        <div
          class="orders-live__error"
          role="alert"
          data-testid="connection-error"
        >
          <p>{{ message }}</p>
          <button type="button" (click)="retry()">Reintentar conexión</button>
        </div>
      }

      @if (invalidEventNotice(); as notice) {
        <p
          class="orders-live__notice"
          role="status"
          data-testid="invalid-event-notice"
        >
          {{ notice }}
        </p>
      }

      @if (orders().length > 0) {
        <ul class="orders-live__list" data-testid="orders-list">
          @for (order of orders(); track order.orderId) {
            <li
              class="orders-live__item"
              [attr.data-order-id]="order.orderId"
            >
              <app-order-card [order]="order"></app-order-card>
            </li>
          }
        </ul>
      } @else if (connectionState() === 'live') {
        <p class="orders-live__empty">No hay órdenes para mostrar.</p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .orders-live {
        display: grid;
        gap: 1rem;
      }

      .orders-live__header {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        justify-content: space-between;
        gap: 0.5rem;
      }

      .orders-live__header h2,
      .orders-live__header p,
      .orders-live__error p,
      .orders-live__notice {
        margin: 0;
      }

      .orders-live__connection[data-state='live'] {
        color: #166534;
      }

      .orders-live__connection[data-state='error'] {
        color: #b91c1c;
      }

      .orders-live__error {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        border: 1px solid #fecaca;
        border-radius: 0.5rem;
        background: #fef2f2;
        color: #991b1b;
      }

      .orders-live__notice {
        padding: 0.75rem 1rem;
        border: 1px solid #fde68a;
        border-radius: 0.5rem;
        background: #fffbeb;
        color: #92400e;
      }

      .orders-live__list {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
        gap: 1rem;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .orders-live__item {
        min-width: 0;
      }
    `,
  ],
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  readonly orders = signal<OrderView[]>([]);
  readonly visibleOrders = this.orders;

  readonly connectionState = signal<OrdersConnectionState>('connecting');
  readonly connectionStatus = this.connectionState;

  readonly errorMessage = signal<string | null>(null);
  readonly connectionError = this.errorMessage;

  readonly invalidEventNotice = signal<string | null>(null);
  readonly invalidEventMessage = this.invalidEventNotice;
  readonly notice = this.invalidEventNotice;

  readonly isLoading = computed(
    () => this.connectionState() === 'connecting',
  );
  readonly hasConnectionError = computed(
    () => this.connectionState() === 'error',
  );

  private subscriptions = new Subscription();
  private generation = 0;
  private destroyed = false;

  constructor(
    @Inject(ORDERS_REALTIME_PORT)
    private readonly realtimePort: OrdersRealtimePort,
  ) {}

  ngOnInit(): void {
    this.retry();
  }

  retry(): void {
    throw new Error('TODO(reto): retry');
  }

  ngOnDestroy(): void {
    throw new Error('TODO(reto): ngOnDestroy');
  }

  private applySnapshot(
    snapshot: OrderView[],
    generation: number,
  ): void {
    throw new Error('TODO(reto): applySnapshot');
  }

  private openRealtimeStream(generation: number): void {
    throw new Error('TODO(reto): openRealtimeStream');
  }

  private applyRealtimeEvent(
    event: OrderRealtimeEvent,
    generation: number,
  ): void {
    throw new Error('TODO(reto): applyRealtimeEvent');
  }

  private handleConnectionError(
    error: unknown,
    generation: number,
    fallbackMessage: string,
  ): void {
    throw new Error('TODO(reto): handleConnectionError');
  }

  private isCurrent(generation: number): boolean {
    throw new Error('TODO(reto): isCurrent');
  }
}

function normalizeSnapshot(snapshot: readonly OrderView[]): OrderView[] {
  const normalized: OrderView[] = [];

  for (const order of snapshot) {
    const existingIndex = normalized.findIndex(
      (candidate: OrderView) => candidate.orderId === order.orderId,
    );

    if (existingIndex === -1) {
      normalized.push(copyOrderView(order));
      continue;
    }

    const current = normalized[existingIndex];
    if (
      current !== undefined &&
      isNewerOrderVersion(current, order)
    ) {
      normalized[existingIndex] = copyOrderView(order);
    }
  }

  return normalized;
}

function mergeRealtimeOrder(
  currentOrders: OrderView[],
  candidate: OrderView,
): OrderView[] {
  const existingIndex = currentOrders.findIndex(
    (order: OrderView) => order.orderId === candidate.orderId,
  );

  if (existingIndex === -1) {
    return [...currentOrders, copyOrderView(candidate)];
  }

  const current = currentOrders[existingIndex];
  if (
    current === undefined ||
    !isNewerOrderVersion(current, candidate)
  ) {
    return currentOrders;
  }

  const updatedOrders = currentOrders.slice();
  updatedOrders[existingIndex] = copyOrderView(candidate);
  return updatedOrders;
}

function resolveErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (error instanceof Error) {
    const message = error.message.trim();
    if (message.length > 0) {
      return message;
    }
  }

  return fallbackMessage;
}