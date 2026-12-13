// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  Injectable,
  Logger,
  Module,
  type InjectionToken,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
  type Provider,
} from '@nestjs/common';

import { OrderRealtimeHub } from './application/order-realtime-hub';
import { OrderStateProjector } from './application/order-state-projector';
import type { OrderEvent } from './domain/models/order-event.model';
import { toOrderRealtimeEvent } from './domain/models/order-realtime-event.model';
import type { OrderState } from './domain/models/order-state.model';
import { OrderEventDeadLetterPort } from './domain/ports/order-event-dead-letter.port';
import { OrderEventHandler } from './domain/ports/order-event-handler.port';
import { KafkaConsumerPort } from './domain/ports/kafka-consumer.port';
import { KafkaProducerPort } from './domain/ports/kafka-producer.port';
import { OrderRealtimePublisher } from './domain/ports/order-realtime-publisher.port';
import { OrderStateRepository } from './domain/ports/order-state-repository.port';
import { OrderUpdatesStream } from './domain/ports/order-updates-stream.port';
import { KafkaConsumerClient } from './infrastructure/kafka/kafka-consumer.client';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventDeadLetter } from './infrastructure/kafka/kafka-order-event-dead-letter';
import { OrderEventPublisher } from './infrastructure/kafka/order-event-publisher';
import { KafkaProducerClient } from './infrastructure/kafka/kafka-producer.client';
import { InMemoryOrderStateRepository } from './infrastructure/persistence/in-memory-order-state.repository';
import { OrderEventsController } from './interfaces/http/order-events.controller';
import { OrderStatusController } from './interfaces/http/order-status.controller';

/**
 * La configuración no secreta siempre tiene un valor por defecto local.
 * Así el proceso puede arrancar y quedar escuchando aunque Kafka no exista.
 */
function readEnvironment(name: string): string | undefined {
  const value = process.env[name];

  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readPositiveInteger(name: string, fallback: number): number {
  const raw = readEnvironment(name);

  if (raw === undefined) {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

const ORDER_EVENTS_TOPIC =
  readEnvironment('KAFKA_ORDER_EVENTS_TOPIC') ??
  readEnvironment('KAFKA_TOPIC') ??
  'order-events';

const DEAD_LETTER_TOPIC =
  readEnvironment('KAFKA_DEAD_LETTER_TOPIC') ??
  ORDER_EVENTS_TOPIC + '-dlq';

const CONSUMER_START_ATTEMPTS = readPositiveInteger(
  'KAFKA_CONSUMER_START_ATTEMPTS',
  5,
);

const CONSUMER_START_RETRY_MS = readPositiveInteger(
  'KAFKA_CONSUMER_START_RETRY_MS',
  2000,
);

type DeadLetterProducer = ConstructorParameters<
  typeof KafkaOrderEventDeadLetter
>[0];

/**
 * Adapta el puerto de publicación de tiempo real a la instancia única del hub.
 * El proyector trabaja con OrderState; el hub difunde OrderRealtimeEvent.
 */
class HubOrderRealtimePublisher extends OrderRealtimePublisher {
  constructor(private readonly hub: OrderRealtimeHub) {
    super();
  }

  publish(state: OrderState): void {
    throw new Error('TODO(reto): publish');
  }
}

/**
 * Adapta el contrato OrderEventHandler al caso de uso de proyección.
 * El consumidor Kafka sólo conoce el puerto; la transición vive en el proyector.
 */
class ProjectorOrderEventHandler extends OrderEventHandler {
  constructor(private readonly projector: OrderStateProjector) {
    super();
  }

  async handle(event: OrderEvent): Promise<void> {
    await this.projector.apply(event);
  }
}

/**
 * Arranca el consumo fuera del camino crítico del bootstrap.
 * Si el broker no está disponible la API sigue escuchando y se reintenta en
 * segundo plano; ninguna promesa queda sin manejador de rechazo.
 */
@Injectable()
class KafkaConsumerLifecycle
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(KafkaConsumerLifecycle.name);
  private startTimer?: NodeJS.Timeout;
  private stopping = false;

  constructor(private readonly consumer: KafkaOrderEventConsumer) {}

  onApplicationBootstrap(): void {
    this.startTimer = setTimeout(() => {
      void this.startConsumerWithRetry().catch((error: unknown) => {
        this.logger.error(
          'Fallo inesperado en el arranque del consumidor: ' +
            describeError(error),
        );
      });
    }, 0);
    this.startTimer.unref?.();
  }

  async onApplicationShutdown(): Promise<void> {
    this.stopping = true;

    if (this.startTimer !== undefined) {
      clearTimeout(this.startTimer);
      this.startTimer = undefined;
    }

    try {
      await this.consumer.stop();
    } catch (error) {
      this.logger.warn(
        'No se pudo detener el consumidor Kafka limpiamente: ' +
          describeError(error),
      );
    }
  }

  private async startConsumerWithRetry(): Promise<void> {
    for (let attempt = 1; attempt <= CONSUMER_START_ATTEMPTS; attempt += 1) {
      if (this.stopping) {
        return;
      }

      try {
        await this.consumer.start();
        this.logger.log(
          'Consumidor Kafka suscrito al topic ' + ORDER_EVENTS_TOPIC + '.',
        );
        return;
      } catch (error) {
        const detail = describeError(error);

        if (this.stopping || attempt >= CONSUMER_START_ATTEMPTS) {
          this.logger.error(
            'No se pudo iniciar el consumidor Kafka tras ' +
              attempt +
              ' intento(s): ' +
              detail +
              '. La API sigue disponible; el consumo en tiempo real queda detenido.',
          );
          return;
        }

        this.logger.warn(
          'Intento ' +
            attempt +
            '/' +
            CONSUMER_START_ATTEMPTS +
            ' de inicio del consumidor Kafka fallido: ' +
            detail +
            '. Se reintentará en ' +
            CONSUMER_START_RETRY_MS +
            ' ms.',
        );
        await delay(CONSUMER_START_RETRY_MS);
      }
    }
  }
}

function isInjectionToken(value: unknown): value is InjectionToken {
  return (
    typeof value === 'string' ||
    typeof value === 'symbol' ||
    typeof value === 'function'
  );
}

/**
 * El controlador de órdenes puede exponer sus tokens como clase, texto o
 * símbolo. Se registran las formas públicas conocidas para que el binding
 * funcione sin acoplar el módulo a un detalle interno del controlador.
 */
function resolveOrderStatusTokens(): {
  repository: InjectionToken[];
  updates: InjectionToken[];
} {
  const repository: InjectionToken[] = [
    OrderStateRepository,
    'ORDER_STATE_REPOSITORY',
  ];
  const updates: InjectionToken[] = [
    OrderUpdatesStream,
    'ORDER_UPDATES_STREAM',
  ];

  try {
    const controllerModule = require('./interfaces/http/order-status.controller') as Record<
      string,
      unknown
    >;
    const repositoryToken = controllerModule.ORDER_STATE_REPOSITORY_TOKEN;
    const updatesToken = controllerModule.ORDER_UPDATES_STREAM_TOKEN;

    if (
      isInjectionToken(repositoryToken) &&
      !repository.includes(repositoryToken)
    ) {
      repository.push(repositoryToken);
    }

    if (isInjectionToken(updatesToken) && !updates.includes(updatesToken)) {
      updates.push(updatesToken);
    }
  } catch {
    // Si el controlador no publica constantes, bastan los tokens de puerto.
  }

  return { repository, updates };
}

const orderStatusTokens = resolveOrderStatusTokens();

const orderStatusProviders = [
  ...orderStatusTokens.repository.map((token) => ({
    provide: token,
    useExisting: OrderStateRepository,
  })),
  ...orderStatusTokens.updates.map((token) => ({
    provide: token,
    useExisting: OrderUpdatesStream,
  })),
] as Provider[];

@Module({
  controllers: [OrderEventsController, OrderStatusController],
  providers: [
    KafkaProducerClient,
    {
      provide: KafkaProducerPort,
      useExisting: KafkaProducerClient,
    },
    KafkaConsumerClient,
    {
      provide: KafkaConsumerPort,
      useExisting: KafkaConsumerClient,
    },
    InMemoryOrderStateRepository,
    {
      provide: OrderStateRepository,
      useExisting: InMemoryOrderStateRepository,
    },
    OrderRealtimeHub,
    {
      provide: OrderUpdatesStream,
      useExisting: OrderRealtimeHub,
    },
    {
      provide: OrderRealtimePublisher,
      useFactory: (hub: OrderRealtimeHub) => new HubOrderRealtimePublisher(hub),
      inject: [OrderRealtimeHub],
    },
    {
      provide: OrderStateProjector,
      useFactory: (
        repository: OrderStateRepository,
        realtimePublisher: OrderRealtimePublisher,
      ) => new OrderStateProjector(repository, realtimePublisher),
      inject: [OrderStateRepository, OrderRealtimePublisher],
    },
    {
      provide: OrderEventHandler,
      useFactory: (projector: OrderStateProjector) =>
        new ProjectorOrderEventHandler(projector),
      inject: [OrderStateProjector],
    },
    {
      provide: OrderEventPublisher,
      useFactory: (producer: KafkaProducerPort) =>
        new OrderEventPublisher(producer, ORDER_EVENTS_TOPIC),
      inject: [KafkaProducerPort],
    },
    {
      provide: KafkaOrderEventDeadLetter,
      useFactory: (producer: KafkaProducerClient) =>
        new KafkaOrderEventDeadLetter(
          producer as unknown as DeadLetterProducer,
          {
            deadLetterTopic: DEAD_LETTER_TOPIC,
            sourceTopic: ORDER_EVENTS_TOPIC,
            includeErrorStack: false,
          },
        ),
      inject: [KafkaProducerClient],
    },
    {
      provide: OrderEventDeadLetterPort,
      useExisting: KafkaOrderEventDeadLetter,
    },
    {
      provide: KafkaOrderEventConsumer,
      useFactory: (
        consumer: KafkaConsumerPort,
        handler: OrderEventHandler,
        deadLetter: OrderEventDeadLetterPort,
      ) =>
        new KafkaOrderEventConsumer(consumer, handler, deadLetter, {
          topic: ORDER_EVENTS_TOPIC,
        }),
      inject: [KafkaConsumerPort, OrderEventHandler, OrderEventDeadLetterPort],
    },
    KafkaConsumerLifecycle,
    ...orderStatusProviders,
  ],
  exports: [
    OrderEventPublisher,
    KafkaOrderEventConsumer,
    OrderStateProjector,
    OrderRealtimeHub,
    OrderStateRepository,
    OrderUpdatesStream,
    OrderRealtimePublisher,
    OrderEventHandler,
  ],
})
export class AppModule {}