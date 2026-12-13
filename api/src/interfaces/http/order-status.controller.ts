import {
  Controller,
  Get,
  Inject,
  Optional,
  Param,
  Sse,
  type MessageEvent,
} from '@nestjs/common';
import { Observable } from 'rxjs';

import type { OrderState } from '../../domain/models/order-state.model';
import * as orderStateRepositoryModule from '../../domain/ports/order-state-repository.port';
import * as orderUpdatesStreamModule from '../../domain/ports/order-updates-stream.port';
import type { OrderStateRepository } from '../../domain/ports/order-state-repository.port';
import type { OrderUpdatesStream } from '../../domain/ports/order-updates-stream.port';

type InjectionToken = string | symbol;

function resolveInjectionToken(
  moduleExports: object,
  candidates: readonly string[],
  fallback: string,
): InjectionToken {
  const exportedValues = moduleExports as Record<string, unknown>;

  for (const candidate of candidates) {
    const value = exportedValues[candidate];

    if (
      typeof value === 'string' ||
      typeof value === 'symbol' ||
      typeof value === 'function'
    ) {
      return value as InjectionToken;
    }
  }

  return fallback;
}

const ORDER_STATE_REPOSITORY_TOKEN = resolveInjectionToken(
  orderStateRepositoryModule,
  [
    'ORDER_STATE_REPOSITORY',
    'ORDER_STATE_REPOSITORY_PORT',
    'ORDER_STATE_REPOSITORY_TOKEN',
    'OrderStateRepository',
    'OrderStateRepositoryPort',
  ],
  'ORDER_STATE_REPOSITORY',
);

const ORDER_UPDATES_STREAM_TOKEN = resolveInjectionToken(
  orderUpdatesStreamModule,
  [
    'ORDER_UPDATES_STREAM',
    'ORDER_UPDATES_STREAM_PORT',
    'ORDER_UPDATES_STREAM_TOKEN',
    'OrderUpdatesStream',
    'OrderUpdatesStreamPort',
  ],
  'ORDER_UPDATES_STREAM',
);

@Controller('orders')
export class OrderStatusController {
  constructor(
    @Optional()
    @Inject(ORDER_STATE_REPOSITORY_TOKEN)
    private readonly orderStates: OrderStateRepository,
    @Optional()
    @Inject(ORDER_UPDATES_STREAM_TOKEN)
    private readonly updatesStream: OrderUpdatesStream,
  ) {}

  @Get()
  async listOrderStates(): Promise<OrderState[]> {
    // TODO(reto): consultar el puerto de estados y devolver la fotografía actual.
    throw new Error('TODO(reto): implement listOrderStates');
  }

  @Sse('stream')
  streamOrderUpdates(): Observable<MessageEvent> {
    // TODO(reto): adaptar la suscripción del puerto a un Observable SSE y
    // liberar la suscripción cuando el cliente cierre la conexión.
    throw new Error('TODO(reto): implement streamOrderUpdates');
  }

  @Get(':orderId')
  async getOrderState(
    @Param('orderId') orderId: string,
  ): Promise<OrderState> {
    // TODO(reto): consultar el puerto por orderId y distinguir una orden
    // inexistente de un fallo del repositorio.
    throw new Error(`TODO(reto): implement getOrderState for ${orderId}`);
  }
}