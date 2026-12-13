/**
 * Contrato del dominio para derivar mensajes que no pueden procesarse.
 * El consumidor depende de este puerto y no de un cliente Kafka concreto.
 */
export interface OrderEventDeadLetterRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly payload: string;
  readonly value: string;
  readonly reason: string;
  readonly error?: unknown;
  readonly orderId?: string;
  readonly eventId?: string;
  readonly originalTopic?: string;
  readonly originalPayload?: string;
  readonly receivedAt?: string;
  readonly cause?: unknown;
}

/**
 * Punto de extensión para el adaptador dead-letter. Los alias opcionales
 * permiten que los adaptadores de infraestructura expongan una operación
 * equivalente sin obligar al núcleo a conocer su nombre concreto.
 */
export interface OrderEventDeadLetter {
  publish(record: OrderEventDeadLetterRecord): Promise<void>;
  send?(record: OrderEventDeadLetterRecord): Promise<void>;
  write?(record: OrderEventDeadLetterRecord): Promise<void>;
  deadLetter?(record: OrderEventDeadLetterRecord): Promise<void>;
  handle?(record: OrderEventDeadLetterRecord): Promise<void>;
  emit?(record: OrderEventDeadLetterRecord): Promise<void>;
}

/**
 * Token con forma de clase para mantener el mismo estilo de inyección que
 * los demás puertos del proyecto. Los adaptadores pueden extenderlo o
 * implementar la interfaz homónima.
 */
export abstract class OrderEventDeadLetterPort {
  abstract publish(record: OrderEventDeadLetterRecord): Promise<void>;
}

export const OrderEventDeadLetter = OrderEventDeadLetterPort;
export const ORDER_EVENT_DEAD_LETTER = OrderEventDeadLetterPort;
export const ORDER_EVENT_DEAD_LETTER_PORT = OrderEventDeadLetterPort;
export const ORDER_EVENT_DEAD_LETTER_CHANNEL = OrderEventDeadLetterPort;

export type OrderEventDeadLetterHandler = OrderEventDeadLetter;
export type DeadLetterPort = OrderEventDeadLetterPort;