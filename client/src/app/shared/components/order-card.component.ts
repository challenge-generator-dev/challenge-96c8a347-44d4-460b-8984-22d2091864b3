import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import type { OrderView } from '../../core/models/order-view.model';

type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

/**
 * Componente presentacional: recibe una orden por input y no conoce
 * adaptadores, endpoints, fetch ni EventSource.
 */
@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'order-card-host',
  },
  template: `
    <article
      class="order-card"
      [attr.aria-label]="'Orden ' + order().orderId + ', estado ' + order().status"
    >
      <header class="order-card__header">
        <div class="order-card__identity">
          <span class="order-card__eyebrow">Orden</span>
          <h2 class="order-card__title">{{ order().orderId }}</h2>
        </div>

        <span class="order-card__status" [attr.data-tone]="statusTone()">
          {{ order().status }}
        </span>
      </header>

      <dl class="order-card__details">
        <div class="order-card__detail">
          <dt>Versión</dt>
          <dd>{{ order().version }}</dd>
        </div>

        <div class="order-card__detail">
          <dt>Última actualización</dt>
          <dd>
            <time [attr.datetime]="order().updatedAt">
              {{ order().updatedAt | date: 'medium' : 'UTC' }}
            </time>
          </dd>
        </div>

        <div class="order-card__detail order-card__detail--wide">
          <dt>Último evento</dt>
          <dd class="order-card__event-id">{{ order().lastEventId }}</dd>
        </div>
      </dl>

      @if (order().note) {
        <p class="order-card__note">{{ order().note }}</p>
      }
    </article>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .order-card {
      display: grid;
      gap: 1rem;
      padding: 1.25rem;
      border: 1px solid #d8dee9;
      border-radius: 0.875rem;
      background: #ffffff;
      color: #172033;
      box-shadow: 0 0.5rem 1.5rem rgb(23 32 51 / 8%);
    }

    .order-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }

    .order-card__identity {
      min-width: 0;
    }

    .order-card__eyebrow {
      display: block;
      margin-bottom: 0.25rem;
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .order-card__title {
      margin: 0;
      overflow-wrap: anywhere;
      font-size: 1.125rem;
      line-height: 1.4;
    }

    .order-card__status {
      flex: none;
      padding: 0.3rem 0.65rem;
      border-radius: 999px;
      background: #eef2f7;
      color: #475569;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: capitalize;
    }

    .order-card__status[data-tone='success'] {
      background: #dcfce7;
      color: #166534;
    }

    .order-card__status[data-tone='warning'] {
      background: #fef3c7;
      color: #92400e;
    }

    .order-card__status[data-tone='danger'] {
      background: #fee2e2;
      color: #991b1b;
    }

    .order-card__details {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.875rem;
      margin: 0;
    }

    .order-card__detail {
      min-width: 0;
    }

    .order-card__detail--wide {
      grid-column: 1 / -1;
    }

    .order-card dt {
      margin-bottom: 0.25rem;
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .order-card dd {
      margin: 0;
      font-size: 0.875rem;
      font-variant-numeric: tabular-nums;
    }

    .order-card__event-id {
      overflow-wrap: anywhere;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    }

    .order-card__note {
      margin: 0;
      padding-top: 0.875rem;
      border-top: 1px solid #e2e8f0;
      color: #475569;
      font-size: 0.875rem;
      line-height: 1.55;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    @media (max-width: 32rem) {
      .order-card__header {
        flex-direction: column;
      }

      .order-card__details {
        grid-template-columns: minmax(0, 1fr);
      }

      .order-card__detail--wide {
        grid-column: auto;
      }
    }
  `,
})
export class OrderCardComponent {
  readonly order = input.required<OrderView>();

  protected readonly statusTone = computed<StatusTone>(() => {
    const status = this.order().status.trim().toLowerCase();

    if (['confirmed', 'paid', 'completed', 'delivered'].includes(status)) {
      return 'success';
    }

    if (['cancelled', 'canceled', 'failed', 'rejected'].includes(status)) {
      return 'danger';
    }

    if (['created', 'pending', 'processing', 'shipped'].includes(status)) {
      return 'warning';
    }

    return 'neutral';
  });
}