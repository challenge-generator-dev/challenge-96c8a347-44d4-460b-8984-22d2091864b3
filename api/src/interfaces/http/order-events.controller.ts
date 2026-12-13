import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  HttpStatus,
  Logger,
  Post,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  createOrderEvent,
  type OrderEvent,
} from '../../domain/models/order-event.model';
import {
  InvalidOrderEventError,
  OrderEventPublishError,
  OrderEventPublisher,
} from '../../infrastructure/kafka/order-event-publisher';
import { PublishOrderEventRequest } from './dto/publish-order-event.request';

const DEFAULT_EVENT_VERSION = 0;
const BAD_GATEWAY_MESSAGE =
  'The order event could not be published. Please retry later.';

/**
 * Adaptador HTTP de entrada para la publicación manual o de demostración
 * de eventos de órdenes. Normaliza identificador y fecha, delega el envío
 * en OrderEventPublisher y traduce los fallos del broker a 502 sin filtrar
 * detalles de infraestructura.
 */
@Controller('orders')
export class OrderEventsController {
  private readonly logger = new Logger(OrderEventsController.name);

  constructor(private readonly orderEventPublisher: OrderEventPublisher) {}

  @Post('events')
  async publishOrderEvent(
    @Body() request: PublishOrderEventRequest,
  ): Promise<OrderEvent> {
    const orderId = this.requireText(request?.orderId, 'orderId');
    const status = this.requireText(request?.status, 'status');
    const eventId = this.optionalText(request?.eventId) ?? randomUUID();
    const version = this.normalizeVersion(request?.version);
    const occurredAt = this.normalizeOccurredAt(request?.occurredAt);
    const note = this.optionalText(request?.note);

    const event = this.buildEvent({
      eventId,
      orderId,
      status,
      version,
      occurredAt,
      ...(note !== undefined ? { note } : {}),
    });

    try {
      await this.orderEventPublisher.publish(event);
    } catch (error) {
      throw this.translatePublishFailure(error, event);
    }

    this.logger.log(
      `Order event ${event.eventId} for order ${event.orderId} published.`,
    );
    return event;
  }

  private requireText(value: unknown, field: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${field} is required.`);
    }
    return value.trim();
  }

  private optionalText(value: unknown): string | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  private normalizeVersion(value: unknown): number {
    if (value === undefined || value === null) {
      return DEFAULT_EVENT_VERSION;
    }
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new BadRequestException(
        'version must be a non-negative integer.',
      );
    }
    return value;
  }

  private normalizeOccurredAt(value: unknown): string {
    const raw = this.optionalText(value);
    if (raw === undefined) {
      return new Date().toISOString();
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(
        'occurredAt must be a valid ISO-8601 date.',
      );
    }
    return parsed.toISOString();
  }

  private buildEvent(input: {
    eventId: string;
    orderId: string;
    status: string;
    version: number;
    occurredAt: string;
    note?: string;
  }): OrderEvent {
    try {
      return createOrderEvent(input);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : 'invalid event payload';
      throw new BadRequestException(reason);
    }
  }

  private translatePublishFailure(
    error: unknown,
    event: OrderEvent,
  ): Error {
    if (error instanceof InvalidOrderEventError) {
      return new BadRequestException(error.message);
    }

    if (error instanceof OrderEventPublishError) {
      this.logger.error(
        `Failed to publish order event ${event.eventId}: ${error.message}`,
        error.cause instanceof Error ? error.cause.stack : undefined,
      );
      return new BadGatewayException(BAD_GATEWAY_MESSAGE);
    }

    this.logger.error(
      `Unexpected failure publishing order event ${event.eventId}.`,
      error instanceof Error ? error.stack : String(error),
    );
    return new BadGatewayException(BAD_GATEWAY_MESSAGE);
  }
}