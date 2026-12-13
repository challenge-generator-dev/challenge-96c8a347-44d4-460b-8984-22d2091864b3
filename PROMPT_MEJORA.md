# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/infrastructure/kafka/order-event-publisher.ts` — La pieza p1 (publicación de eventos Kafka con particionado y mapeo de errores, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — La pieza p2 (consumo Kafka con confirmación condicionada y tratamiento de poison messages, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-state-projector.ts` — La pieza p3 (proyección idempotente y validación de transiciones de órdenes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-realtime-hub.ts` — La pieza p4 (difusión de cambios y aislamiento de suscriptores, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/app.module.ts` — absorbida: fuga de la pieza p1
- `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p6 (estado reactivo y visualización en tiempo real con Angular, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000/api):
  - `POST /orders/events`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `GET /orders/stream`
- `client` expone http (api: http://localhost:3000/api):
  - `POST /orders/events`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `GET /orders/stream`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/infrastructure/kafka/order-event-publisher.ts` — `KafkaProducerPort.send`: Se invoca `send` sobre `KafkaProducerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.module.ts` — `KafkaConsumerPort.stop`: Se invoca `stop` sobre `KafkaConsumerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.module.ts` — `KafkaConsumerPort.start`: Se invoca `start` sobre `KafkaConsumerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.module.ts` — `OrderStateRepository.includes`: Se invoca `includes` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.module.ts` — `OrderStateRepository.push`: Se invoca `push` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/app.module.ts` — `OrderStateRepository.map`: Se invoca `map` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e m7)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de API para consumir eventos Kafka
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del entorno y publicación de eventos — objetivo: Configurar el entorno de desarrollo y publicar eventos en un topic Kafka. — entregable (NO resolver): Entorno de desarrollo configurado y eventos publicados en Kafka.
- Fase 2: Consumo de eventos y procesamiento — objetivo: Consumir eventos desde un topic Kafka y procesar los mensajes para actualizar el estado de las órdenes. — entregable (NO resolver): Eventos consumidos desde Kafka y estado de las órdenes actualizado.
- Fase 3: Exposición de datos y decisiones de diseño — objetivo: Exponer los datos procesados a través de una API y tomar decisiones de diseño para mejorar la eficiencia y la escalabilidad del sistema. — entregable (NO resolver): API de consulta y SSE, vista Angular en vivo y nota de decisiones de diseño vinculada a las piezas y pruebas de la fase.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/models/order-event.model.ts ===
export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];
export type OrderStatus = string;

export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
  readonly note?: string;
}

export type OrderEventInput = OrderEvent;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isOptionalNote(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function isValidVersion(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredString(value.eventId) &&
    isRequiredString(value.orderId) &&
    isRequiredString(value.status) &&
    isValidVersion(value.version) &&
    isRequiredString(value.occurredAt) &&
    isOptionalNote(value.note)
  );
}

export function createOrderEvent(input: OrderEventInput): OrderEvent {
  if (!isOrderEvent(input)) {
    throw new TypeError('The supplied value is not a valid order event.');
  }

  return Object.freeze({
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    version: input.version,
    occurredAt: input.occurredAt.trim(),
    ...(input.note !== undefined ? { note: input.note } : {}),
  });
}

// === ARCHIVO: api/src/domain/models/order-state.model.ts ===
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

// === ARCHIVO: api/src/domain/models/order-realtime-event.model.ts ===
import type { OrderState } from './order-state.model';

export interface OrderRealtimeEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly version: number;
  readonly updatedAt: string;
  readonly note?: string;
}

export type OrderRealtimeEventPayload = Readonly<OrderRealtimeEvent>;

export interface OrderRealtimeEventInput {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  updatedAt: string;
  note?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderRealtimeEvent(
  value: unknown,
): value is OrderRealtimeEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredString(value.eventId) &&
    isRequiredString(value.orderId) &&
    isRequiredString(value.status) &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    value.version >= 0 &&
    isRequiredString(value.updatedAt) &&
    (value.note === undefined || typeof value.note === 'string')
  );
}

export function createOrderRealtimeEvent(
  input: OrderRealtimeEventInput,
): OrderRealtimeEvent {
  if (!isOrderRealtimeEvent(input)) {
    throw new TypeError('The supplied value is not a valid realtime event.');
  }

  return Object.freeze({
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    version: input.version,
    updatedAt: input.updatedAt.trim(),
    ...(input.note !== undefined ? { note: input.note } : {}),
  });
}

export function toOrderRealtimeEvent(
  state: OrderState,
): OrderRealtimeEvent {
  return createOrderRealtimeEvent({
    eventId: state.lastEventId,
    orderId: state.orderId,
    status: state.status,
    version: state.version,
    updatedAt: state.updatedAt,
    ...(state.note !== undefined ? { note: state.note } : {}),
  });
}

// === ARCHIVO: api/src/domain/ports/kafka-producer.port.ts ===
export interface KafkaProducerRecord {
  readonly topic: string;
  readonly key: string;
  readonly value: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly timestamp?: string;
}

export type KafkaProducerMessage = KafkaProducerRecord;

export interface KafkaProducerRecordInput {
  topic: string;
  key: string;
  payload: unknown;
  headers?: Readonly<Record<string, string>>;
  timestamp?: string;
}

export abstract class KafkaProducerPort {
  abstract publish(record: KafkaProducerRecord): Promise<void>;
}

export const KAFKA_PRODUCER = KafkaProducerPort;
export const KAFKA_PRODUCER_PORT = KafkaProducerPort;

export function createKafkaProducerRecord(
  input: KafkaProducerRecordInput,
): KafkaProducerRecord {
  if (!input.topic.trim() || !input.key.trim()) {
    throw new TypeError('A Kafka record requires a topic and a partition key.');
  }

  const serializedPayload = JSON.stringify(input.payload);

  if (serializedPayload === undefined) {
    throw new TypeError('The Kafka record payload is not serializable.');
  }

  return Object.freeze({
    topic: input.topic.trim(),
    key: input.key.trim(),
    value: serializedPayload,
    ...(input.headers !== undefined
      ? { headers: Object.freeze({ ...input.headers }) }
      : {}),
    ...(input.timestamp !== undefined
      ? { timestamp: input.timestamp }
      : {}),
  });
}

// === ARCHIVO: api/src/domain/ports/kafka-consumer.port.ts ===
export type KafkaMessageHeaderValue = string | Uint8Array | undefined;

export interface KafkaConsumerMessage {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key?: string | null;
  readonly value: string;
  readonly headers?: Readonly<Record<string, KafkaMessageHeaderValue>>;
  readonly timestamp?: string;
}

export type KafkaIncomingMessage = KafkaConsumerMessage;
export type KafkaConsumerRecord = KafkaConsumerMessage;

export interface KafkaConsumerSubscription {
  readonly topic: string;
  readonly fromBeginning?: boolean;
}

export interface KafkaOffsetCommit {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

export type KafkaConsumerMessageHandler = (
  message: KafkaConsumerMessage,
) => Promise<void>;

export abstract class KafkaConsumerPort {
  abstract subscribe(handler: KafkaConsumerMessageHandler): Promise<void>;

  abstract commitOffset(commit: KafkaOffsetCommit): Promise<void>;
}

export const KAFKA_CONSUMER = KafkaConsumerPort;
export const KAFKA_CONSUMER_PORT = KafkaConsumerPort;

export class KafkaMessageDeserializationError extends Error {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly cause?: unknown;

  constructor(
    topic: string,
    partition: number,
    offset: string,
    reason: string,
    cause?: unknown,
  ) {
    super(
      `Unable to deserialize Kafka message ${topic}/${partition}/${offset}: ${reason}`,
    );
    this.name = 'KafkaMessageDeserializationError';
    this.topic = topic;
    this.partition = partition;
    this.offset = offset;
    this.cause = cause;
  }
}

export function parseKafkaMessageValue<T>(
  message: KafkaConsumerMessage,
  guard?: (value: unknown) => value is T,
): T {
  let parsed: unknown;

  try {
    parsed = JSON.parse(message.value);
  } catch (error) {
    throw new KafkaMessageDeserializationError(
      message.topic,
      message.partition,
      message.offset,
      'the payload is not valid JSON',
      error,
    );
  }

  if (guard !== undefined && !guard(parsed)) {
    throw new KafkaMessageDeserializationError(
      message.topic,
      message.partition,
      message.offset,
      'the JSON payload does not match the expected contract',
    );
  }

  return parsed as T;
}

// === ARCHIVO: api/src/domain/ports/order-event-handler.port.ts ===
import type { OrderEvent } from '../models/order-event.model';

export abstract class OrderEventHandler {
  abstract handle(event: OrderEvent): Promise<void>;
}

export type OrderEventHandlerPort = OrderEventHandler;
export const OrderEventHandlerPort = OrderEventHandler;

export const ORDER_EVENT_HANDLER = OrderEventHandler;
export const ORDER_EVENT_HANDLER_PORT = OrderEventHandler;

export type OrderEventHandlerFunction = (
  event: OrderEvent,
) => Promise<void>;

// === ARCHIVO: api/src/infrastructure/kafka/order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  createKafkaProducerRecord,
  KafkaProducerPort,
  KafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import {
  isOrderEvent,
  KNOWN_ORDER_STATUSES,
  OrderEvent,
} from '../../domain/models/order-event.model';
import type { KafkaTopicConfig } from '../config/kafka.config';

export interface KafkaTopicConfigLike {
  readonly topic?: string;
  readonly topicName?: string;
  readonly orderEventsTopic?: string;
  readonly orderEventsTopicName?: string;
  readonly orderEvents?: string;
  readonly orderTopic?: string;
  readonly ordersTopic?: string;
  readonly ordersEventsTopic?: string;
  readonly eventsTopic?: string;
  readonly topics?: {
    readonly orderEvents?: string;
    readonly orders?: string;
    readonly events?: string;
    readonly orderEventsTopic?: string;
  };
}

export class InvalidOrderEventError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidOrderEventError';
  }
}

export class OrderEventPublishError extends Error {
  readonly eventId: string;
  readonly cause?: unknown;

  constructor(eventId: string, cause: unknown) {
    super(`No se pudo publicar el evento de orden ${eventId}.`);
    this.name = 'OrderEventPublishError';
    this.eventId = eventId;
    this.cause = cause;
  }
}

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

const PUBLISHABLE_STATUSES: ReadonlySet<string> = new Set<string>([
  ...KNOWN_ORDER_STATUSES,
  'CREATED',
]);

/**
 * Adaptador de salida que traduce un OrderEvent al contrato del producer
 * Kafka. La clave de partición es el orderId para conservar el orden de los
 * eventos de una misma orden.
 */
export class OrderEventPublisher {
  constructor(
    private readonly producer: KafkaProducerPort,
    private readonly config: KafkaTopicConfig | KafkaTopicConfigLike | string,
  ) {}

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  private assertPublishable(event: OrderEvent): void {
    throw new Error('TODO(reto): assertPublishable');
  }

  private resolveTopic(): string {
    throw new Error('TODO(reto): resolveTopic');
  }

  private async send(record: KafkaProducerRecord): Promise<void> {
    const producer = this.producer as unknown as {
      publish?: (kafkaRecord: KafkaProducerRecord) => Promise<void>;
      send?: (kafkaRecord: KafkaProducerRecord) => Promise<void>;
    };

    if (typeof producer.publish === 'function') {
      await producer.publish(record);
      return;
    }

    if (typeof producer.send === 'function') {
      await producer.send(record);
      return;
    }

    throw new Error('KafkaProducer no expone una operación de publicación.');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-consumer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  isOrderEvent,
  OrderEvent,
} from '../../domain/models/order-event.model';
import {
  KafkaConsumerMessage,
  KafkaConsumerMessageHandler,
  KafkaConsumerPort,
  parseKafkaMessageValue,
} from '../../domain/ports/kafka-consumer.port';
import { OrderEventHandler } from '../../domain/ports/order-event-handler.port';
import type { OrderEventDeadLetter } from '../../domain/ports/order-event-dead-letter.port';
import type { KafkaTopicConfig } from '../config/kafka.config';

export interface KafkaConsumerLike {
  subscribe?: (handler: KafkaConsumerMessageHandler) => Promise<void>;
  subscribeToTopic?: (
    subscription: { topic: string; fromBeginning?: boolean },
    handler: KafkaConsumerMessageHandler,
  ) => Promise<void>;
  commitOffset?: (commit: {
    topic: string;
    partition: number;
    offset: string;
  }) => Promise<void>;
  commit?: (commit: {
    topic: string;
    partition: number;
    offset: string;
  }) => Promise<void>;
  disconnect?: () => Promise<void>;
  stop?: () => Promise<void>;
  unsubscribe?: () => Promise<void>;
}

export interface OrderEventHandlerLike {
  handle?: (event: OrderEvent) => Promise<void>;
  handleEvent?: (event: OrderEvent) => Promise<void>;
}

export interface OrderEventDeadLetterRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly payload: string;
  readonly value: string;
  readonly reason: string;
  readonly error?: unknown;
}

export interface OrderEventDeadLetterLike {
  publish?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  send?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  write?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  deadLetter?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  handle?: (record: OrderEventDeadLetterRecord) => Promise<void>;
  emit?: (record: OrderEventDeadLetterRecord) => Promise<void>;
}

export interface KafkaConsumerConfigLike {
  readonly topic?: string;
  readonly topicName?: string;
  readonly orderEventsTopic?: string;
  readonly orderEventsTopicName?: string;
  readonly orderEvents?: string;
  readonly orderTopic?: string;
  readonly ordersTopic?: string;
  readonly ordersEventsTopic?: string;
  readonly eventsTopic?: string;
  readonly topics?: {
    readonly orderEvents?: string;
    readonly orders?: string;
    readonly events?: string;
    readonly orderEventsTopic?: string;
  };
}

const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

/**
 * Adaptador de entrada que suscribe el topic de órdenes y entrega cada evento
 * al puerto de aplicación. El offset solo se confirma cuando el handler o el
 * dead-letter terminaron correctamente.
 */
export class KafkaOrderEventConsumer {
  private started = false;

  constructor(
    private readonly consumer: KafkaConsumerPort | KafkaConsumerLike,
    private readonly handler: OrderEventHandler | OrderEventHandlerLike,
    private readonly deadLetter:
      | OrderEventDeadLetter
      | OrderEventDeadLetterLike,
    private readonly config:
      | KafkaTopicConfig
      | KafkaConsumerConfigLike
      | string = {},
  ) {}

  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  async handleMessage(message: KafkaConsumerMessage): Promise<void> {
    throw new Error('TODO(reto): handleMessage');
  }

  private async dispatchEvent(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): dispatchEvent');
  }

  private async commit(message: KafkaConsumerMessage): Promise<void> {
    throw new Error('TODO(reto): commit');
  }

  private async routeToDeadLetter(
    message: KafkaConsumerMessage,
    reason: string,
    cause: unknown,
  ): Promise<void> {
    throw new Error('TODO(reto): routeToDeadLetter');
  }

  private resolveTopic(): string {
    throw new Error('TODO(reto): resolveTopic');
  }
}

// === ARCHIVO: api/src/application/order-state-projector.ts ===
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

// === ARCHIVO: api/src/application/order-realtime-hub.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderRealtimeEvent } from '../domain/models/order-realtime-event.model';

export type OrderRealtimeSubscriber = (change: OrderRealtimeEvent) => void;

export type OrderRealtimeUnsubscribe = () => void;

/**
 * Hub de aplicación que difunde cambios de órdenes a suscriptores en memoria.
 * No conoce HTTP ni Kafka: solo mantiene suscripciones y entrega eventos.
 */
export class OrderRealtimeHub {
  private readonly subscribers = new Set<OrderRealtimeSubscriber>();

  publish(change: OrderRealtimeEvent): void {
    throw new Error('TODO(reto): publish');
  }

  subscribe(subscriber: OrderRealtimeSubscriber): OrderRealtimeUnsubscribe {
    throw new Error('TODO(reto): subscribe');
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { OrderEvent } from '../domain/models/order-event.model';
import { KafkaProducerRecord } from '../domain/ports/kafka-producer.port';
import {
  InvalidOrderEventError,
  OrderEventPublishError,
  OrderEventPublisher,
} from '../infrastructure/kafka/order-event-publisher';

const TOPIC = 'orders.events';

class RecordingProducer {
  readonly records: KafkaProducerRecord[] = [];

  constructor(private readonly failure?: unknown) {}

  async publish(record: KafkaProducerRecord): Promise<void> {
    if (this.failure !== undefined) {
      throw this.failure;
    }

    this.records.push(record);
  }
}

function buildEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'PENDING',
    version: 1,
    occurredAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderEventPublisher', () => {
  it('publica un evento válido con la clave de la orden', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = buildEvent();

    await publisher.publish(event);

    expect(producer.records).toHaveLength(1);
    const record = producer.records[0];
    expect(record.topic).toBe(TOPIC);
    expect(record.key).toBe('o-1');

    const payload = JSON.parse(record.value) as OrderEvent;
    expect(payload.eventId).toBe('evt-1');
    expect(payload.orderId).toBe('o-1');
    expect(payload.status).toBe('PENDING');
    expect(payload.version).toBe(1);
  });

  it('rechaza un evento sin orderId', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = {
      eventId: 'evt-2',
      status: 'PENDING',
      version: 1,
      occurredAt: '2026-01-01T00:00:00.000Z',
    } as unknown as OrderEvent;

    await expect(publisher.publish(event)).rejects.toBeInstanceOf(
      InvalidOrderEventError,
    );
    expect(producer.records).toHaveLength(0);
  });

  it('rechaza un tipo de evento no soportado', async () => {
    const producer = new RecordingProducer();
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });
    const event = buildEvent({ status: 'INVENTORY_ADJUSTED' });

    await expect(publisher.publish(event)).rejects.toBeInstanceOf(
      InvalidOrderEventError,
    );
    expect(producer.records).toHaveLength(0);
  });

  it('encapsula la indisponibilidad del broker', async () => {
    const cause = new Error('Broker no disponible');
    const producer = new RecordingProducer(cause);
    const publisher = new OrderEventPublisher(producer, { topic: TOPIC });

    const error = await publisher
      .publish(buildEvent())
      .then(() => undefined, (reason: unknown) => reason);

    expect(error).toBeInstanceOf(OrderEventPublishError);
    expect((error as OrderEventPublishError).cause).toBe(cause);
    expect(producer.records).toHaveLength(0);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import {
  KafkaOrderEventConsumer,
  type KafkaConsumerLike,
  type OrderEventDeadLetterLike,
  type OrderEventDeadLetterRecord,
  type OrderEventHandlerLike,
} from '../infrastructure/kafka/kafka-order-event-consumer';
import type {
  KafkaConsumerMessage,
  KafkaConsumerMessageHandler,
  KafkaOffsetCommit,
} from '../domain/ports/kafka-consumer.port';
import type { OrderEvent } from '../domain/models/order-event.model';
import {
  InvalidOrderTransitionError,
  OrderStateProjector,
  type OrderRealtimePublisherLike,
  type OrderStateRepositoryLike,
} from '../application/order-state-projector';
import type { OrderState } from '../domain/models/order-state.model';

class FakeKafkaConsumer {
  private handler?: KafkaConsumerMessageHandler;
  readonly commits: KafkaOffsetCommit[] = [];

  constructor(private readonly lifecycle: string[]) {}

  async subscribe(handler: KafkaConsumerMessageHandler): Promise<void> {
    this.handler = handler;
  }

  async commitOffset(commit: KafkaOffsetCommit): Promise<void> {
    this.commits.push(commit);
    this.lifecycle.push('committed');
  }

  async deliver(message: KafkaConsumerMessage): Promise<void> {
    if (!this.handler) {
      throw new Error('The consumer did not subscribe a handler.');
    }

    await this.handler(message);
  }
}

class RecordingOrderEventHandler {
  readonly events: OrderEvent[] = [];

  constructor(
    private readonly lifecycle: string[],
    private readonly failure?: Error,
  ) {}

  async handle(event: OrderEvent): Promise<void> {
    this.lifecycle.push('handled');

    if (this.failure) {
      throw this.failure;
    }

    this.events.push(event);
  }
}

class RecordingDeadLetter {
  readonly records: OrderEventDeadLetterRecord[] = [];

  constructor(
    private readonly lifecycle: string[],
    private readonly failure?: Error,
  ) {}

  async publish(record: OrderEventDeadLetterRecord): Promise<void> {
    this.lifecycle.push('dead-letter');

    if (this.failure) {
      throw this.failure;
    }

    this.records.push(record);
  }
}

class InMemoryOrderStateRepository {
  private readonly states = new Map<string, OrderState>();
  readonly saved: OrderState[] = [];

  constructor(
    private readonly lifecycle: string[],
    initialState?: OrderState,
  ) {
    if (initialState) {
      this.states.set(initialState.orderId, initialState);
    }
  }

  async findByOrderId(orderId: string): Promise<OrderState | null> {
    return this.states.get(orderId) ?? null;
  }

  async save(state: OrderState): Promise<void> {
    this.saved.push(state);
    this.states.set(state.orderId, state);
    this.lifecycle.push('saved');
  }
}

class RecordingRealtimePublisher {
  readonly published: OrderState[] = [];

  constructor(private readonly lifecycle: string[]) {}

  async publish(state: OrderState): Promise<void> {
    this.published.push(state);
    this.lifecycle.push('published');
  }
}

function buildOrderEvent(overrides: Partial<OrderEvent> = {}): OrderEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'CONFIRMED',
    version: 1,
    occurredAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function buildKafkaMessage(value: string): KafkaConsumerMessage {
  return {
    topic: 'orders.events',
    partition: 0,
    offset: '42',
    key: 'o-1',
    value,
  };
}

function createConsumerHarness(
  options: { handlerFailure?: Error; deadLetterFailure?: Error } = {},
) {
  const lifecycle: string[] = [];
  const consumerDouble = new FakeKafkaConsumer(lifecycle);
  const handler = new RecordingOrderEventHandler(
    lifecycle,
    options.handlerFailure,
  );
  const deadLetter = new RecordingDeadLetter(
    lifecycle,
    options.deadLetterFailure,
  );
  const consumer = new KafkaOrderEventConsumer(
    consumerDouble as unknown as KafkaConsumerLike,
    handler as unknown as OrderEventHandlerLike,
    deadLetter as unknown as OrderEventDeadLetterLike,
    'orders.events',
  );

  return { consumer, consumerDouble, handler, deadLetter, lifecycle };
}

function buildOrderState(overrides: Partial<OrderState> = {}): OrderState {
  return {
    orderId: 'o-1',
    status: 'CREATED',
    version: 1,
    lastEventId: 'evt-0',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function createProjectorHarness(initialState?: OrderState) {
  const lifecycle: string[] = [];
  const repository = new InMemoryOrderStateRepository(lifecycle, initialState);
  const publisher = new RecordingRealtimePublisher(lifecycle);
  const projector = new OrderStateProjector(
    repository as unknown as OrderStateRepositoryLike,
    publisher as unknown as OrderRealtimePublisherLike,
  );

  return { projector, repository, publisher, lifecycle };
}

describe('KafkaOrderEventConsumer', () => {
  it('procesa un mensaje válido antes de confirmar el offset', async () => {
    const { consumer, consumerDouble, handler, lifecycle } =
      createConsumerHarness();
    await consumer.start();
    const event = buildOrderEvent();

    await consumerDouble.deliver(buildKafkaMessage(JSON.stringify(event)));

    expect(handler.events).toHaveLength(1);
    expect(handler.events[0]).toMatchObject({
      eventId: 'evt-1',
      orderId: 'o-1',
    });
    expect(consumerDouble.commits).toHaveLength(1);
    expect(consumerDouble.commits[0]).toMatchObject({
      topic: 'orders.events',
      partition: 0,
    });
    expect(lifecycle.indexOf('handled')).toBeLessThan(
      lifecycle.indexOf('committed'),
    );
  });

  it('no confirma el offset cuando falla el procesamiento', async () => {
    const { consumer, consumerDouble, lifecycle } = createConsumerHarness({
      handlerFailure: new Error('projection failed'),
    });
    await consumer.start();

    await expect(
      consumerDouble.deliver(
        buildKafkaMessage(JSON.stringify(buildOrderEvent())),
      ),
    ).rejects.toThrow('projection failed');

    expect(lifecycle).toContain('handled');
    expect(consumerDouble.commits).toHaveLength(0);
  });

  it('deriva un payload inválido a dead-letter', async () => {
    const { consumer, consumerDouble, handler, deadLetter, lifecycle } =
      createConsumerHarness();
    await consumer.start();
    const invalidPayload = '{not-valid-json';

    await consumerDouble.deliver(buildKafkaMessage(invalidPayload));

    expect(handler.events).toHaveLength(0);
    expect(deadLetter.records).toHaveLength(1);
    expect(deadLetter.records[0].payload).toBe(invalidPayload);
    expect(deadLetter.records[0].reason.length).toBeGreaterThan(0);
    expect(consumerDouble.commits).toHaveLength(1);
    expect(lifecycle.indexOf('dead-letter')).toBeLessThan(
      lifecycle.indexOf('committed'),
    );
  });

  it('no confirma un payload inválido si falla dead-letter', async () => {
    const { consumer, consumerDouble, deadLetter, lifecycle } =
      createConsumerHarness({
        deadLetterFailure: new Error('dead-letter unavailable'),
      });
    await consumer.start();

    await expect(
      consumerDouble.deliver(buildKafkaMessage('{not-valid-json')),
    ).rejects.toThrow('dead-letter unavailable');

    expect(deadLetter.records).toHaveLength(0);
    expect(lifecycle).toContain('dead-letter');
    expect(consumerDouble.commits).toHaveLength(0);
  });
});

describe('OrderStateProjector', () => {
  it('crea el estado con OrderCreated', async () => {
    const { projector, repository, publisher, lifecycle } =
      createProjectorHarness();
    const event = buildOrderEvent({
      eventId: 'evt-created-1',
      status: 'OrderCreated',
      version: 1,
    });

    const state = await projector.apply(event);

    expect(state.orderId).toBe('o-1');
    expect(state.version).toBe(1);
    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0]).toEqual(state);
    expect(publisher.published).toHaveLength(1);
    expect(publisher.published[0]).toEqual(state);
    expect(lifecycle.indexOf('saved')).toBeLessThan(
      lifecycle.indexOf('published'),
    );
  });

  it('aplica una transición válida y publica el nuevo estado', async () => {
    const existing = buildOrderState({
      status: 'CREATED',
      version: 1,
      lastEventId: 'evt-1',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const event = buildOrderEvent({
      eventId: 'evt-2',
      status: 'SHIPPED',
      version: 2,
    });

    const state = await projector.apply(event);

    expect(state.status).toBe('SHIPPED');
    expect(state.version).toBeGreaterThan(1);
    expect(repository.saved).toHaveLength(1);
    expect(repository.saved[0].status).toBe('SHIPPED');
    expect(publisher.published).toHaveLength(1);
    expect(publisher.published[0]).toEqual(state);
  });

  it('no repite efectos para un eventId duplicado', async () => {
    const existing = buildOrderState({
      status: 'SHIPPED',
      version: 2,
      lastEventId: 'evt-dup',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const duplicate = buildOrderEvent({
      eventId: 'evt-dup',
      status: 'DELIVERED',
      version: 3,
    });

    const state = await projector.apply(duplicate);

    expect(state).toEqual(existing);
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });

  it('rechaza una transición inválida sin persistir', async () => {
    const existing = buildOrderState({
      status: 'CANCELLED',
      version: 2,
      lastEventId: 'evt-2',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const event = buildOrderEvent({
      eventId: 'evt-3',
      status: 'SHIPPED',
      version: 3,
    });

    await expect(projector.apply(event)).rejects.toBeInstanceOf(
      InvalidOrderTransitionError,
    );
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });

  it('ignora un evento con versión anterior', async () => {
    const existing = buildOrderState({
      status: 'CONFIRMED',
      version: 5,
      lastEventId: 'evt-5',
    });
    const { projector, repository, publisher } =
      createProjectorHarness(existing);
    const stale = buildOrderEvent({
      eventId: 'evt-4',
      status: 'SHIPPED',
      version: 4,
    });

    const state = await projector.apply(stale);

    expect(state).toEqual(existing);
    expect(repository.saved).toHaveLength(0);
    expect(publisher.published).toHaveLength(0);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { OrderRealtimeHub } from '../application/order-realtime-hub';
import type { OrderRealtimeEvent } from '../domain/models/order-realtime-event.model';

function buildRealtimeEvent(
  overrides: Partial<OrderRealtimeEvent> = {},
): OrderRealtimeEvent {
  return {
    eventId: 'evt-1',
    orderId: 'o-1',
    status: 'SHIPPED',
    version: 2,
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('OrderRealtimeHub', () => {
  it('difunde un cambio a todos los suscriptores activos', () => {
    const hub = new OrderRealtimeHub();
    const first = jest.fn();
    const second = jest.fn();
    hub.subscribe(first);
    hub.subscribe(second);
    const change = buildRealtimeEvent();

    hub.publish(change);

    expect(first).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledWith(change);
    expect(second).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledWith(change);
  });

  it('detiene la entrega tras cancelar una suscripción', () => {
    const hub = new OrderRealtimeHub();
    const cancelled = jest.fn();
    const active = jest.fn();
    const cancel = hub.subscribe(cancelled);
    hub.subscribe(active);
    const change = buildRealtimeEvent();

    cancel();
    hub.publish(change);

    expect(cancelled).not.toHaveBeenCalled();
    expect(active).toHaveBeenCalledTimes(1);
    expect(active).toHaveBeenCalledWith(change);
  });

  it('aísla a un suscriptor que falla', () => {
    const hub = new OrderRealtimeHub();
    const received: OrderRealtimeEvent[] = [];
    const failing = jest.fn(() => {
      throw new Error('subscriber unavailable');
    });
    const healthy = jest.fn((change: OrderRealtimeEvent) => {
      received.push(change);
    });
    hub.subscribe(failing);
    hub.subscribe(healthy);
    const firstChange = buildRealtimeEvent();

    expect(() => hub.publish(firstChange)).not.toThrow();

    expect(failing).toHaveBeenCalledTimes(1);
    expect(healthy).toHaveBeenCalledWith(firstChange);

    const secondChange = buildRealtimeEvent({ eventId: 'evt-2', version: 3 });
    hub.publish(secondChange);

    expect(failing).toHaveBeenCalledTimes(1);
    expect(healthy).toHaveBeenCalledTimes(2);
    expect(received).toEqual([firstChange, secondChange]);
  });

  it('publicar sin suscriptores es una operación vacía', () => {
    const hub = new OrderRealtimeHub();

    expect(() => hub.publish(buildRealtimeEvent())).not.toThrow();
  });
});

// === ARCHIVO: api/src/domain/ports/order-event-dead-letter.port.ts ===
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

// === ARCHIVO: api/src/infrastructure/config/kafka.config.ts ===
import { Injectable, Optional } from '@nestjs/common';

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface KafkaSaslConfig {
  readonly mechanism: KafkaSaslMechanism;
  readonly username: string;
  readonly password: string;
}

export interface KafkaRetryConfig {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaTopicsConfig {
  readonly orderEvents: string;
  readonly orderEventsTopic: string;
  readonly orderEventsTopicName: string;
  readonly deadLetter: string;
  readonly deadLetterTopic: string;
  readonly orderEventsDeadLetter: string;
  readonly orderEventsDeadLetterTopic: string;
  readonly orderEventsDlq: string;
  readonly orderEventsDlqTopic: string;
}

export interface KafkaTopicConfig {
  readonly topic: string;
  readonly topicName: string;
  readonly orderEvents: string;
  readonly orderEventsTopic: string;
  readonly orderEventsTopicName: string;
  readonly deadLetter: string;
  readonly deadLetterTopic: string;
  readonly orderEventsDeadLetter: string;
  readonly orderEventsDeadLetterTopic: string;
  readonly orderEventsDlq: string;
  readonly topics: KafkaTopicsConfig;
}

export interface KafkaConfig extends KafkaTopicConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly groupId: string;
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetryConfig;
  readonly allowAutoTopicCreation?: boolean;
}

/**
 * Forma parcial que aceptan los adaptadores cuando se construyen de manera
 * explícita. La configuración cargada desde entorno siempre es completa.
 */
export interface KafkaProducerClientConfig {
  readonly clientId?: string;
  readonly brokers?: readonly string[];
  readonly ssl?: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout?: number;
  readonly requestTimeout?: number;
  readonly retry?: Partial<KafkaRetryConfig>;
  readonly allowAutoTopicCreation?: boolean;
}

export type KafkaTopics = KafkaTopicsConfig;
export type KafkaConfigOptions = KafkaConfig;
export type KafkaClientConfig = KafkaConfig;
export type KafkaConsumerConfig = KafkaConfig;
export type KafkaProducerConfig = KafkaProducerClientConfig;

const DEFAULT_BROKER = 'localhost:9092';
const DEFAULT_ORDER_EVENTS_TOPIC = 'order-events';

function readSetting(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: string,
): string {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function readInteger(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
): number {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function readDecimal(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: number,
): number {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function readBoolean(
  env: NodeJS.ProcessEnv,
  keys: readonly string[],
  fallback: boolean,
): boolean {
  const raw = readSetting(env, keys, '');
  if (raw === '') {
    return fallback;
  }

  const normalized = raw.toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }
  return fallback;
}

function readBrokers(env: NodeJS.ProcessEnv): string[] {
  const configured = readSetting(
    env,
    [
      'KAFKA_BROKERS',
      'KAFKA_BROKER_LIST',
      'KAFKA_BOOTSTRAP_SERVERS',
      'BOOTSTRAP_SERVERS',
    ],
    DEFAULT_BROKER,
  );

  const brokers = configured
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : [DEFAULT_BROKER];
}

function readSasl(env: NodeJS.ProcessEnv): KafkaSaslConfig | undefined {
  const username = readSetting(
    env,
    ['KAFKA_SASL_USERNAME', 'KAFKA_USERNAME'],
    '',
  );

  if (username === '') {
    return undefined;
  }

  const configuredMechanism = readSetting(
    env,
    ['KAFKA_SASL_MECHANISM'],
    'plain',
  ).toLowerCase();

  const mechanism: KafkaSaslMechanism =
    configuredMechanism === 'scram-sha-256' ||
    configuredMechanism === 'scram-sha-512'
      ? configuredMechanism
      : 'plain';

  return {
    mechanism,
    username,
    password: readSetting(
      env,
      ['KAFKA_SASL_PASSWORD', 'KAFKA_PASSWORD'],
      '',
    ),
  };
}

function buildTopics(
  orderEvents: string,
  deadLetter: string,
): KafkaTopicsConfig {
  return Object.freeze({
    orderEvents,
    orderEventsTopic: orderEvents,
    orderEventsTopicName: orderEvents,
    deadLetter,
    deadLetterTopic: deadLetter,
    orderEventsDeadLetter: deadLetter,
    orderEventsDeadLetterTopic: deadLetter,
    orderEventsDlq: deadLetter,
    orderEventsDlqTopic: deadLetter,
  });
}

function buildTopicAliases(
  orderEvents: string,
  deadLetter: string,
): KafkaTopicConfig {
  return {
    topic: orderEvents,
    topicName: orderEvents,
    orderEvents,
    orderEventsTopic: orderEvents,
    orderEventsTopicName: orderEvents,
    deadLetter,
    deadLetterTopic: deadLetter,
    orderEventsDeadLetter: deadLetter,
    orderEventsDeadLetterTopic: deadLetter,
    orderEventsDlq: deadLetter,
    topics: buildTopics(orderEvents, deadLetter),
  };
}

function firstText(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function normalizeBrokers(
  brokers: string | readonly string[] | undefined,
): string[] | undefined {
  if (brokers === undefined) {
    return undefined;
  }

  const values = typeof brokers === 'string' ? brokers.split(',') : brokers;
  const normalized = values
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return normalized.length > 0 ? normalized : undefined;
}

/**
 * Lee configuración no secreta desde entorno. Ninguna variable es
 * obligatoria: el arranque local siempre dispone de valores utilizables.
 */
export function loadKafkaConfig(
  env: NodeJS.ProcessEnv = process.env,
): KafkaConfig {
  const orderEvents = readSetting(
    env,
    [
      'KAFKA_ORDER_EVENTS_TOPIC',
      'ORDER_EVENTS_TOPIC',
      'KAFKA_TOPIC_ORDER_EVENTS',
    ],
    DEFAULT_ORDER_EVENTS_TOPIC,
  );

  const deadLetter = readSetting(
    env,
    [
      'KAFKA_DEAD_LETTER_TOPIC',
      'KAFKA_ORDER_EVENTS_DLQ_TOPIC',
      'KAFKA_ORDER_EVENTS_DEAD_LETTER_TOPIC',
      'DEAD_LETTER_TOPIC',
    ],
    `${orderEvents}-dlq`,
  );

  const sasl = readSasl(env);

  return {
    clientId: readSetting(
      env,
      ['KAFKA_CLIENT_ID', 'CLIENT_ID'],
      'order-events-api',
    ),
    brokers: readBrokers(env),
    groupId: readSetting(
      env,
      ['KAFKA_GROUP_ID', 'KAFKA_CONSUMER_GROUP_ID', 'CONSUMER_GROUP_ID'],
      'order-events-consumer',
    ),
    ssl: readBoolean(env, ['KAFKA_SSL', 'KAFKA_SSL_ENABLED'], false),
    ...(sasl !== undefined ? { sasl } : {}),
    connectionTimeout: readInteger(
      env,
      ['KAFKA_CONNECTION_TIMEOUT', 'KAFKA_CONNECTION_TIMEOUT_MS'],
      10_000,
    ),
    requestTimeout: readInteger(
      env,
      ['KAFKA_REQUEST_TIMEOUT', 'KAFKA_REQUEST_TIMEOUT_MS'],
      30_000,
    ),
    retry: {
      retries: readInteger(env, ['KAFKA_RETRIES'], 5),
      initialRetryTime: readInteger(
        env,
        ['KAFKA_INITIAL_RETRY_TIME', 'KAFKA_RETRY_INITIAL_MS'],
        300,
      ),
      maxRetryTime: readInteger(
        env,
        ['KAFKA_MAX_RETRY_TIME', 'KAFKA_RETRY_MAX_MS'],
        30_000,
      ),
      factor: readDecimal(env, ['KAFKA_RETRY_FACTOR'], 0.2),
      multiplier: readDecimal(env, ['KAFKA_RETRY_MULTIPLIER'], 2),
    },
    allowAutoTopicCreation: readBoolean(
      env,
      ['KAFKA_ALLOW_AUTO_TOPIC_CREATION'],
      false,
    ),
    ...buildTopicAliases(orderEvents, deadLetter),
  };
}

/**
 * Completa una configuración parcial sin perder los valores por defecto.
 * Resulta útil para pruebas y para adaptadores construidos manualmente.
 */
export function mergeKafkaConfig(
  base: KafkaConfig,
  override: Partial<KafkaConfig>,
): KafkaConfig {
  const orderEvents =
    firstText(
      override.orderEventsTopic,
      override.orderEvents,
      override.orderEventsTopicName,
      override.topics?.orderEvents,
      override.topics?.orderEventsTopic,
    ) ?? base.orderEvents;

  const deadLetter =
    firstText(
      override.deadLetterTopic,
      override.deadLetter,
      override.orderEventsDeadLetterTopic,
      override.orderEventsDlq,
      override.topics?.deadLetter,
      override.topics?.deadLetterTopic,
    ) ?? base.deadLetter;

  const retry: KafkaRetryConfig = {
    retries: override.retry?.retries ?? base.retry.retries,
    initialRetryTime:
      override.retry?.initialRetryTime ?? base.retry.initialRetryTime,
    maxRetryTime: override.retry?.maxRetryTime ?? base.retry.maxRetryTime,
    factor: override.retry?.factor ?? base.retry.factor,
    multiplier: override.retry?.multiplier ?? base.retry.multiplier,
  };

  return {
    clientId: firstText(override.clientId) ?? base.clientId,
    brokers: normalizeBrokers(override.brokers) ?? [...base.brokers],
    groupId: firstText(override.groupId) ?? base.groupId,
    ssl: override.ssl ?? base.ssl,
    sasl: override.sasl ?? base.sasl,
    connectionTimeout:
      override.connectionTimeout ?? base.connectionTimeout,
    requestTimeout: override.requestTimeout ?? base.requestTimeout,
    retry,
    allowAutoTopicCreation:
      override.allowAutoTopicCreation ?? base.allowAutoTopicCreation,
    ...buildTopicAliases(orderEvents, deadLetter),
  };
}

export const createKafkaConfig = loadKafkaConfig;
export const getKafkaConfig = loadKafkaConfig;
export const buildKafkaConfig = loadKafkaConfig;
export const loadKafkaConfiguration = loadKafkaConfig;

export type KafkaConfigFactory = KafkaConfig &
  ((env?: NodeJS.ProcessEnv) => KafkaConfig);

/**
 * Objeto invocable y, a la vez, configuración ya resuelta. Así puede usarse
 * como valor de proveedor, como factory o pasarse directamente a un adapter.
 */
export const kafkaConfig: KafkaConfigFactory = Object.assign(
  (env: NodeJS.ProcessEnv = process.env): KafkaConfig => loadKafkaConfig(env),
  loadKafkaConfig(),
);

export const KAFKA_CONFIG: KafkaConfigFactory = kafkaConfig;
export const KAFKA_CONFIG_TOKEN = KAFKA_CONFIG;

export const kafkaConfigProvider = {
  provide: KAFKA_CONFIG,
  useFactory: (): KafkaConfig => loadKafkaConfig(),
};

@Injectable()
export class KafkaConfigService {
  private readonly configuration: KafkaConfig;

  constructor(@Optional() config?: Partial<KafkaConfig>) {
    const base = loadKafkaConfig();
    this.configuration =
      config === undefined ? base : mergeKafkaConfig(base, config);
  }

  get config(): KafkaConfig {
    return this.configuration;
  }

  get value(): KafkaConfig {
    return this.configuration;
  }

  getKafkaConfig(): KafkaConfig {
    return this.configuration;
  }

  get clientId(): string {
    return this.configuration.clientId;
  }

  get brokers(): string[] {
    return [...this.configuration.brokers];
  }

  get groupId(): string {
    return this.configuration.groupId;
  }

  get ssl(): boolean {
    return this.configuration.ssl;
  }

  get sasl(): KafkaSaslConfig | undefined {
    return this.configuration.sasl;
  }

  get connectionTimeout(): number {
    return this.configuration.connectionTimeout;
  }

  get requestTimeout(): number {
    return this.configuration.requestTimeout;
  }

  get retry(): KafkaRetryConfig {
    return this.configuration.retry;
  }

  get topics(): KafkaTopicsConfig {
    return this.configuration.topics;
  }

  get orderEventsTopic(): string {
    return this.configuration.orderEventsTopic;
  }

  get deadLetterTopic(): string {
    return this.configuration.deadLetterTopic;
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-producer.client.ts ===
import {
  Inject,
  Injectable,
  OnApplicationShutdown,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import {
  Kafka,
  logLevel,
  type KafkaConfig as KafkaJsOptions,
  type Producer,
  type ProducerConfig,
} from 'kafkajs';
import {
  KafkaProducerPort,
  type KafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import {
  KAFKA_CONFIG,
  loadKafkaConfig,
  type KafkaConfig,
  type KafkaProducerClientConfig,
  type KafkaRetryConfig,
  type KafkaSaslConfig,
} from '../config/kafka.config';

export type KafkaProducerConfigInput =
  | KafkaConfig
  | KafkaProducerClientConfig
  | string
  | readonly string[];

interface ResolvedKafkaProducerConfig {
  readonly clientId: string;
  readonly brokers: string[];
  readonly ssl: boolean;
  readonly sasl?: KafkaSaslConfig;
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetryConfig;
  readonly allowAutoTopicCreation: boolean;
}

function looksLikeBrokerList(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized.includes(',') ||
    normalized.includes(':') ||
    normalized === 'localhost' ||
    normalized.startsWith('kafka')
  );
}

function normalizeBrokers(
  value: string | readonly string[] | undefined,
): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }

  const candidates = typeof value === 'string' ? value.split(',') : value;
  const brokers = candidates
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return brokers.length > 0 ? brokers : undefined;
}

function isConfigObject(
  value: unknown,
): value is KafkaConfig | KafkaProducerClientConfig {
  return (
    (typeof value === 'object' && value !== null && !Array.isArray(value)) ||
    typeof value === 'function'
  );
}

function validNumber(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function resolveProducerConfig(
  input?: KafkaProducerConfigInput,
  secondary?: string | readonly string[],
): ResolvedKafkaProducerConfig {
  const environment = loadKafkaConfig();
  const source = isConfigObject(input) ? input : undefined;

  let clientId: string | undefined;
  let brokerSetting: string | readonly string[] | undefined;

  if (Array.isArray(input)) {
    brokerSetting = input;
    if (typeof secondary === 'string') {
      clientId = secondary;
    }
  } else if (typeof input === 'string') {
    if (Array.isArray(secondary)) {
      clientId = input;
      brokerSetting = secondary;
    } else if (typeof secondary === 'string') {
      if (
        looksLikeBrokerList(secondary) &&
        !looksLikeBrokerList(input)
      ) {
        clientId = input;
        brokerSetting = secondary;
      } else {
        brokerSetting = input;
        clientId = secondary;
      }
    } else if (looksLikeBrokerList(input)) {
      brokerSetting = input;
    } else {
      clientId = input;
    }
  } else if (source !== undefined) {
    clientId = source.clientId;
    brokerSetting = source.brokers;
  } else if (typeof secondary === 'string') {
    clientId = secondary;
  }

  clientId = clientId ?? source?.clientId;
  brokerSetting = brokerSetting ?? source?.brokers;

  const retry: KafkaRetryConfig = {
    retries: validNumber(source?.retry?.retries, environment.retry.retries),
    initialRetryTime: validNumber(
      source?.retry?.initialRetryTime,
      environment.retry.initialRetryTime,
    ),
    maxRetryTime: validNumber(
      source?.retry?.maxRetryTime,
      environment.retry.maxRetryTime,
    ),
    factor: validNumber(source?.retry?.factor, environment.retry.factor),
    multiplier: validNumber(
      source?.retry?.multiplier,
      environment.retry.multiplier,
    ),
  };

  const sasl = source?.sasl ?? environment.sasl;

  return {
    clientId:
      typeof clientId === 'string' && clientId.trim().length > 0
        ? clientId.trim()
        : environment.clientId,
    brokers: normalizeBrokers(brokerSetting) ?? environment.brokers,
    ssl: source?.ssl ?? environment.ssl,
    ...(sasl !== undefined ? { sasl } : {}),
    connectionTimeout: validNumber(
      source?.connectionTimeout,
      environment.connectionTimeout,
    ),
    requestTimeout: validNumber(
      source?.requestTimeout,
      environment.requestTimeout,
    ),
    retry,
    allowAutoTopicCreation:
      source?.allowAutoTopicCreation ??
      environment.allowAutoTopicCreation ??
      false,
  };
}

function toRetryOptions(
  retry: KafkaRetryConfig,
): NonNullable<KafkaJsOptions['retry']> {
  return {
    retries: retry.retries,
    initialRetryTime: retry.initialRetryTime,
    maxRetryTime: retry.maxRetryTime,
    factor: retry.factor,
    multiplier: retry.multiplier,
  };
}

function toSaslOptions(
  sasl: KafkaSaslConfig,
): NonNullable<KafkaJsOptions['sasl']> {
  const credentials = {
    username: sasl.username,
    password: sasl.password,
  };

  switch (sasl.mechanism) {
    case 'scram-sha-256':
      return { mechanism: 'scram-sha-256', ...credentials };
    case 'scram-sha-512':
      return { mechanism: 'scram-sha-512', ...credentials };
    default:
      return { mechanism: 'plain', ...credentials };
  }
}

/**
 * Adaptador de salida hacia Kafka. La conexión es perezosa: construir el
 * módulo o el cliente nunca abre sockets ni requiere que el broker exista.
 */
@Injectable()
export class KafkaProducerClient
  extends KafkaProducerPort
  implements OnModuleDestroy, OnApplicationShutdown
{
  private readonly config: ResolvedKafkaProducerConfig;
  private producer?: Producer;
  private connectionPromise?: Promise<void>;
  private connected = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONFIG)
    config?: KafkaProducerConfigInput,
    @Optional() clientIdOrBrokers?: string | readonly string[],
  ) {
    super();
    this.config = resolveProducerConfig(config, clientIdOrBrokers);
  }

  get isConnected(): boolean {
    return this.connected;
  }

  async connect(): Promise<void> {
    await this.getConnectedProducer();
  }

  async publish(record: KafkaProducerRecord): Promise<void> {
    const topic = record.topic.trim();
    const key = record.key.trim();

    if (topic.length === 0 || key.length === 0) {
      throw new TypeError('Kafka records require a topic and a partition key.');
    }

    const producer = await this.getConnectedProducer();
    const message = {
      key,
      value: record.value,
      ...(record.headers !== undefined
        ? { headers: { ...record.headers } }
        : {}),
      ...(record.timestamp !== undefined
        ? { timestamp: record.timestamp }
        : {}),
    };

    await producer.send({
      topic,
      messages: [message],
      acks: -1,
      timeout: this.config.requestTimeout,
    });
  }

  async send(record: KafkaProducerRecord): Promise<void> {
    await this.publish(record);
  }

  async disconnect(): Promise<void> {
    await this.close();
  }

  async close(): Promise<void> {
    const pendingConnection = this.connectionPromise;

    if (pendingConnection !== undefined) {
      try {
        await pendingConnection;
      } catch {
        // El fallo de conexión ya se propagó al publicador; no queda un
        // producer conectado que deba cerrarse.
      }
    }

    const producer = this.producer;

    try {
      if (producer !== undefined && this.connected) {
        await producer.disconnect();
      }
    } finally {
      this.connected = false;
      this.connectionPromise = undefined;
      this.producer = undefined;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.close();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.close();
  }

  private getOrCreateProducer(): Producer {
    if (this.producer === undefined) {
      const kafka = new Kafka(this.buildKafkaOptions());
      const producerConfig: ProducerConfig = {
        allowAutoTopicCreation: this.config.allowAutoTopicCreation,
        idempotent: true,
        maxInFlightRequests: 1,
        retry: toRetryOptions(this.config.retry),
      };

      this.producer = kafka.producer(producerConfig);
    }

    return this.producer;
  }

  private async getConnectedProducer(): Promise<Producer> {
    const producer = this.getOrCreateProducer();

    if (this.connected) {
      return producer;
    }

    if (this.connectionPromise === undefined) {
      this.connectionPromise = Promise.resolve()
        .then(() => producer.connect())
        .then(() => {
          this.connected = true;
        })
        .catch((error: unknown) => {
          this.connectionPromise = undefined;
          this.producer = undefined;
          this.connected = false;
          throw error;
        });
    }

    await this.connectionPromise;
    return producer;
  }

  private buildKafkaOptions(): KafkaJsOptions {
    const options: KafkaJsOptions = {
      clientId: this.config.clientId,
      brokers: [...this.config.brokers],
      connectionTimeout: this.config.connectionTimeout,
      requestTimeout: this.config.requestTimeout,
      retry: toRetryOptions(this.config.retry),
      logLevel: logLevel.WARN,
    };

    if (this.config.ssl) {
      options.ssl = true;
    }

    if (this.config.sasl !== undefined) {
      options.sasl = toSaslOptions(this.config.sasl);
    }

    return options;
  }
}

export { KafkaProducerClient as KafkaProducer };
export { KafkaProducerClient as KafkaProducerAdapter };
export const KAFKA_PRODUCER_CLIENT = KafkaProducerClient;

export default KafkaProducerClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-consumer.client.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  Optional,
} from '@nestjs/common';
import {
  Consumer,
  EachBatchPayload,
  Kafka,
  KafkaConfig,
  KafkaMessage,
  logLevel,
} from 'kafkajs';
import {
  KafkaConsumerPort as KafkaConsumer,
  KafkaConsumerMessageHandler,
  KafkaIncomingMessage,
  KafkaOffsetCommit,
} from '../../domain/ports/kafka-consumer.port';
import { KafkaTopicConfig } from '../config/kafka.config';

export const KAFKA_CONSUMER_CLIENT = 'KAFKA_CONSUMER_CLIENT';
export const KAFKA_CONSUMER_CONFIG = 'KAFKA_CONSUMER_CONFIG';

export interface KafkaConsumerClientOptions {
  readonly clientId?: string;
  readonly brokers?: string | readonly string[];
  readonly groupId?: string;
  readonly topic?: string;
  readonly fromBeginning?: boolean;
  readonly ssl?: boolean;
  readonly connectionTimeoutMs?: number;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
  readonly retryDelayMs?: number;
  readonly maxRetries?: number;
}

export type KafkaConsumerConfigInput =
  | KafkaTopicConfig
  | KafkaConsumerClientOptions
  | string;

interface ResolvedConsumerOptions {
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly brokers: readonly string[];
  readonly fromBeginning: boolean;
  readonly ssl: boolean;
  readonly connectionTimeoutMs: number;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly retryDelayMs: number;
  readonly maxRetries: number;
}

interface PendingCommit {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function readEnvironment(name: string): string | undefined {
  const value = process.env[name];
  return value !== undefined && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readString(
  source: unknown,
  keys: readonly string[],
): string | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

function readBoolean(
  source: unknown,
  keys: readonly string[],
): boolean | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'string') {
      if (value.toLowerCase() === 'true') {
        return true;
      }
      if (value.toLowerCase() === 'false') {
        return false;
      }
    }
  }

  return undefined;
}

function readPositiveNumber(
  source: unknown,
  keys: readonly string[],
): number | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value;
    }
  }

  return undefined;
}

function splitBrokers(value: string): string[] {
  return value
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);
}

function resolveBrokers(config: unknown): string[] {
  const record = asRecord(config);
  const configured = record?.brokers ?? record?.bootstrapServers;

  if (Array.isArray(configured)) {
    const brokers = configured
      .filter(
        (broker): broker is string =>
          typeof broker === 'string' && broker.trim().length > 0,
      )
      .map((broker) => broker.trim());

    if (brokers.length > 0) {
      return brokers;
    }
  }

  if (typeof configured === 'string' && configured.trim().length > 0) {
    return splitBrokers(configured);
  }

  const fromEnvironment =
    readEnvironment('KAFKA_BROKERS') ?? readEnvironment('KAFKA_BROKER');

  return splitBrokers(fromEnvironment ?? 'localhost:9092');
}

function resolveTopic(config: unknown): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'topic',
    'topicName',
    'orderEventsTopic',
    'orderEventsTopicName',
    'orderEvents',
    'eventsTopic',
    'ordersTopic',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);
  const nested = readString(topics, [
    'orderEvents',
    'orderEventsTopic',
    'orders',
    'events',
    'topic',
  ]);

  return (
    nested ??
    readEnvironment('KAFKA_ORDER_EVENTS_TOPIC') ??
    readEnvironment('KAFKA_TOPIC') ??
    'order-events'
  );
}

function resolveConsumerOptions(
  config: KafkaConsumerConfigInput | undefined,
): ResolvedConsumerOptions {
  const clientId =
    readString(config, ['clientId', 'client', 'id']) ??
    readEnvironment('KAFKA_CLIENT_ID') ??
    'order-events-api';

  const groupId =
    readString(config, ['groupId', 'consumerGroupId', 'consumerGroup']) ??
    readEnvironment('KAFKA_GROUP_ID') ??
    readEnvironment('KAFKA_CONSUMER_GROUP_ID') ??
    'order-events-api';

  const fromBeginning =
    readBoolean(config, ['fromBeginning', 'readFromBeginning']) ??
    readEnvironment('KAFKA_FROM_BEGINNING') === 'true';

  const ssl =
    readBoolean(config, ['ssl', 'tls']) ??
    readEnvironment('KAFKA_SSL') === 'true';

  return {
    clientId,
    groupId,
    brokers: resolveBrokers(config),
    topic: resolveTopic(config),
    fromBeginning,
    ssl,
    connectionTimeoutMs:
      readPositiveNumber(config, [
        'connectionTimeoutMs',
        'connectionTimeout',
      ]) ?? 5000,
    sessionTimeoutMs:
      readPositiveNumber(config, ['sessionTimeoutMs', 'sessionTimeout']) ??
      30000,
    heartbeatIntervalMs:
      readPositiveNumber(config, [
        'heartbeatIntervalMs',
        'heartbeatInterval',
      ]) ?? 3000,
    retryDelayMs:
      readPositiveNumber(config, [
        'retryDelayMs',
        'retryDelay',
        'reconnectDelayMs',
      ]) ?? 3000,
    maxRetries:
      readPositiveNumber(config, ['maxRetries', 'retries']) ?? 8,
  };
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string' ? error : 'error desconocido';
}

function commitKey(topic: string, partition: number): string {
  return `${topic}:${partition}`;
}

function toNextOffset(offset: string): string | undefined {
  if (!/^\d+$/.test(offset)) {
    return undefined;
  }

  return (BigInt(offset) + 1n).toString();
}

/**
 * Adaptador de salida que consume el topic de eventos de órdenes.
 * La lógica de suscripción al handler y la gestión de partes vive aquí;
 * el consumo secuencial y la confirmación de offsets se delegan en la pieza
 * KafkaOrderEventConsumer, y la difusión en tiempo real en OrderRealtimeHub.
 */
@Injectable()
export class KafkaConsumerClient implements KafkaConsumer, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly options: ResolvedConsumerOptions;
  private readonly pendingCommits = new Map<string, PendingCommit>();
  private readonly resumeTimers = new Set<NodeJS.Timeout>();
  private consumer?: Consumer;
  private handler?: KafkaConsumerMessageHandler;
  private stopSignal: Promise<void> = Promise.resolve();
  private resolveStop?: () => void;
  private waitInterrupt?: () => void;
  private started = false;
  private stopped = false;
  private connected = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONSUMER_CONFIG)
    config?: KafkaConsumerConfigInput,
  ) {
    this.options = resolveConsumerOptions(config);
    this.stopSignal = new Promise<void>((resolve) => {
      this.resolveStop = resolve;
    });
  }

  /**
   * Registra el manejador e inicia el ciclo de conexión en segundo plano.
   * La promesa no espera al broker: la aplicación puede arrancar aunque Kafka
   * todavía no esté disponible y el consumidor reintenta hasta suscribirse.
   */
  async subscribe(handler: KafkaConsumerMessageHandler): Promise<void> {
    if (typeof handler !== 'function') {
      throw new TypeError(
        'El consumidor Kafka requiere un manejador de mensajes.',
      );
    }

    this.handler = handler;

    if (this.started) {
      return;
    }

    this.started = true;
    this.stopped = false;

    void this.runLoop().catch((error: unknown) => {
      this.logger.error(
        `El ciclo del consumidor Kafka terminó de forma inesperada: ${describeError(error)}`,
      );
    });
  }

  async commitOffset(commit: KafkaOffsetCommit): Promise<void> {
    if (
      !commit ||
      typeof commit.topic !== 'string' ||
      commit.topic.trim().length === 0 ||
      !Number.isInteger(commit.partition) ||
      commit.partition < 0
    ) {
      throw new TypeError('La confirmación de offset Kafka es inválida.');
    }

    const nextOffset = toNextOffset(commit.offset);

    if (nextOffset === undefined) {
      throw new TypeError(
        `El offset ${String(commit.offset)} no es un offset Kafka válido.`,
      );
    }

    this.pendingCommits.set(commitKey(commit.topic, commit.partition), {
      topic: commit.topic,
      partition: commit.partition,
      offset: nextOffset,
    });

    await this.flushPendingCommits();
  }

  async stop(): Promise<void> {
    if (this.stopped) {
      return;
    }

    this.stopped = true;
    this.connected = false;

    for (const timer of this.resumeTimers) {
      clearTimeout(timer);
    }
    this.resumeTimers.clear();

    this.resolveStop?.();
    this.interruptWait();
    await this.disconnectCurrentConsumer();
    this.pendingCommits.clear();
    this.logger.log('Consumidor Kafka detenido.');
  }

  async disconnect(): Promise<void> {
    await this.stop();
  }

  async unsubscribe(): Promise<void> {
    await this.stop();
  }

  async onModuleDestroy(): Promise<void> {
    await this.stop();
  }

  private async runLoop(): Promise<void> {
    let consecutiveFailures = 0;

    while (!this.stopped) {
      try {
        await this.consumeOnce();
        consecutiveFailures = 0;
      } catch (error) {
        if (this.stopped) {
          break;
        }

        consecutiveFailures += 1;
        this.connected = false;
        await this.disconnectCurrentConsumer();

        this.logger.error(
          `Fallo el ciclo de consumo Kafka (intento ${consecutiveFailures}): ${describeError(error)}`,
        );

        if (consecutiveFailures >= this.options.maxRetries) {
          this.logger.warn(
            'Se alcanzó el máximo de reintentos consecutivos; se continuará reintentando en segundo plano.',
          );
          consecutiveFailures = 0;
        }

        await this.waitBeforeRetry();
      }
    }
  }

  private async consumeOnce(): Promise<void> {
    const kafka = new Kafka(this.buildKafkaOptions());
    const consumer = kafka.consumer({
      groupId: this.options.groupId,
      sessionTimeout: this.options.sessionTimeoutMs,
      heartbeatInterval: this.options.heartbeatIntervalMs,
      retry: {
        retries: this.options.maxRetries,
      },
    });

    this.consumer = consumer;
    this.registerConsumerEvents(consumer);

    await consumer.connect();

    if (this.stopped) {
      await this.disconnectCurrentConsumer();
      return;
    }

    this.connected = true;

    await consumer.subscribe({
      topic: this.options.topic,
      fromBeginning: this.options.fromBeginning,
    });

    await consumer.run({
      autoCommit: false,
      eachBatchAutoResolve: false,
      eachBatch: async (payload: EachBatchPayload): Promise<void> => {
        await this.processBatch(payload);
      },
    });

    this.logger.log(
      `Consumidor suscrito al topic ${this.options.topic} con grupo ${this.options.groupId}.`,
    );

    await this.waitForStopOrCrash();

    if (!this.stopped) {
      throw new Error(
        'El consumidor Kafka dejó de ejecutarse sin una señal de apagado.',
      );
    }
  }

  private buildKafkaOptions(): KafkaConfig {
    return {
      clientId: this.options.clientId,
      brokers: [...this.options.brokers],
      ssl: this.options.ssl,
      connectionTimeout: this.options.connectionTimeoutMs,
      logLevel: logLevel.ERROR,
      retry: {
        retries: this.options.maxRetries,
      },
    };
  }

  private registerConsumerEvents(consumer: Consumer): void {
    consumer.on(consumer.events.CONNECT, () => {
      this.connected = true;
      this.logger.log('Consumidor Kafka conectado.');
    });

    consumer.on(consumer.events.DISCONNECT, () => {
      this.connected = false;
      this.logger.warn('Consumidor Kafka desconectado.');
    });

    consumer.on(consumer.events.CRASH, (event) => {
      const payload = event.payload as
        | { error?: unknown; restart?: boolean }
        | undefined;

      this.connected = false;
      this.logger.error(
        `El consumidor Kafka reportó un crash: ${
          payload?.error !== undefined
            ? describeError(payload.error)
            : 'error desconocido'
        }`,
      );

      if (payload?.restart !== true) {
        this.interruptWait();
      }
    });
  }

  /**
   * Entrega cada mensaje de forma secuencial. El offset solo se resuelve
   * después de que el manejador termine; si falla, se pausa la partición y
   * no se confirma nada para preservar la semántica de al menos una entrega.
   */
  private async processBatch(payload: EachBatchPayload): Promise<void> {
    const { batch, resolveOffset, heartbeat, isRunning, isStale, pause } =
      payload;
    const handler = this.handler;

    if (!handler) {
      this.logger.warn(
        'Se recibió un lote sin manejador registrado; el lote no se procesará.',
      );
      return;
    }

    for (const message of batch.messages) {
      if (!isRunning() || isStale()) {
        return;
      }

      const incoming = this.toIncomingMessage(
        batch.topic,
        batch.partition,
        message,
      );

      try {
        await handler(incoming);
      } catch (error) {
        this.logger.error(
          `Fallo el procesamiento de ${incoming.topic}/${incoming.partition}@${incoming.offset}; el offset queda sin confirmar: ${describeError(error)}`,
        );

        const resume = pause();
        const timer = setTimeout(() => {
          this.resumeTimers.delete(timer);
          try {
            resume();
          } catch {
            // La partición pudo cerrarse mientras estaba pausada.
          }
        }, 1000);
        this.resumeTimers.add(timer);
        return;
      }

      resolveOffset(message.offset);

      const nextOffset = toNextOffset(message.offset);
      if (nextOffset !== undefined) {
        this.pendingCommits.set(commitKey(batch.topic, batch.partition), {
          topic: batch.topic,
          partition: batch.partition,
          offset: nextOffset,
        });
      }

      await this.flushPendingCommits();

      try {
        await heartbeat();
      } catch (error) {
        this.logger.warn(
          `No se pudo enviar heartbeat tras procesar ${incoming.offset}: ${describeError(error)}`,
        );
        return;
      }
    }
  }

  private toIncomingMessage(
    topic: string,
    partition: number,
    message: KafkaMessage,
  ): KafkaIncomingMessage {
    const headers: Record<string, string | Uint8Array | undefined> = {};

    for (const [name, value] of Object.entries(message.headers ?? {})) {
      headers[name] = this.normalizeHeader(value);
    }

    return {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : '',
      headers,
      timestamp: message.timestamp,
    };
  }

  private normalizeHeader(
    value: unknown,
  ): string | Uint8Array | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === 'string') {
      return value;
    }

    if (value instanceof Uint8Array) {
      return new Uint8Array(value);
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const normalized = this.normalizeHeader(item);
        if (normalized !== undefined) {
          return normalized;
        }
      }
      return undefined;
    }

    return String(value);
  }

  private async flushPendingCommits(): Promise<void> {
    const consumer = this.consumer;

    if (!consumer || !this.connected || this.pendingCommits.size === 0) {
      return;
    }

    const pending = [...this.pendingCommits.entries()];

    try {
      await consumer.commitOffsets(
        pending.map(([, commit]) => ({
          topic: commit.topic,
          partition: commit.partition,
          offset: commit.offset,
        })),
      );

      for (const [key] of pending) {
        this.pendingCommits.delete(key);
      }
    } catch (error) {
      this.logger.warn(
        `No se pudieron reenviar offsets pendientes: ${describeError(error)}`,
      );
    }
  }

  private async disconnectCurrentConsumer(): Promise<void> {
    const consumer = this.consumer;
    this.consumer = undefined;
    this.connected = false;

    if (!consumer) {
      return;
    }

    try {
      await consumer.disconnect();
    } catch (error) {
      this.logger.warn(
        `No se pudo cerrar el consumidor Kafka limpiamente: ${describeError(error)}`,
      );
    }
  }

  private async waitBeforeRetry(): Promise<void> {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.resumeTimers.delete(timer);
        resolve();
      }, this.options.retryDelayMs);

      this.resumeTimers.add(timer);
    });
  }

  private waitForStopOrCrash(): Promise<void> {
    return new Promise<void>((resolve) => {
      let settled = false;

      const finish = (): void => {
        if (settled) {
          return;
        }
        settled = true;
        this.waitInterrupt = undefined;
        resolve();
      };

      this.waitInterrupt = finish;
      void this.stopSignal.then(finish);
    });
  }

  private interruptWait(): void {
    const interrupt = this.waitInterrupt;
    this.waitInterrupt = undefined;
    interrupt?.();
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-dead-letter.ts ===
import {
  Inject,
  Injectable,
  Logger,
  Optional,
} from '@nestjs/common';
import {
  KafkaProducerPort as KafkaProducer,
  createKafkaProducerRecord,
} from '../../domain/ports/kafka-producer.port';
import { OrderEventDeadLetter } from '../../domain/ports/order-event-dead-letter.port';
import { KafkaTopicConfig } from '../config/kafka.config';

export const KAFKA_ORDER_EVENT_DEAD_LETTER =
  'KAFKA_ORDER_EVENT_DEAD_LETTER';
export const KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG =
  'KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG';

export type OrderEventDeadLetterPort = OrderEventDeadLetter;

export interface OrderEventDeadLetterRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key?: string | null;
  readonly payload?: unknown;
  readonly value?: unknown;
  readonly reason: string;
  readonly error?: unknown;
  readonly headers?: Readonly<Record<string, unknown>>;
  readonly timestamp?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface KafkaOrderEventDeadLetterOptions {
  readonly deadLetterTopic?: string;
  readonly dltTopic?: string;
  readonly sourceTopic?: string;
  readonly orderEventsTopic?: string;
  readonly includeErrorStack?: boolean;
}

export type KafkaOrderEventDeadLetterConfig =
  | KafkaTopicConfig
  | KafkaOrderEventDeadLetterOptions
  | string;

export class OrderEventDeadLetterPublishError extends Error {
  readonly topic: string;
  readonly cause?: unknown;

  constructor(topic: string, cause: unknown) {
    super(`No se pudo publicar el mensaje fallido en el topic ${topic}.`);
    this.name = 'OrderEventDeadLetterPublishError';
    this.topic = topic;
    this.cause = cause;
  }
}

interface NormalizedDeadLetterMessage {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly payload: unknown;
  readonly rawPayload?: string;
  readonly reason: string;
  readonly error?: unknown;
  readonly headers?: Readonly<Record<string, unknown>>;
  readonly timestamp?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

function readEnvironment(name: string): string | undefined {
  const value = process.env[name];
  return value !== undefined && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function readString(
  source: unknown,
  keys: readonly string[],
): string | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

function readBoolean(
  source: unknown,
  keys: readonly string[],
): boolean | undefined {
  const record = asRecord(source);
  if (!record) {
    return undefined;
  }

  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'boolean') {
      return value;
    }
  }

  return undefined;
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return typeof error === 'string' ? error : 'error desconocido';
}

function resolveSourceTopic(config: unknown): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'sourceTopic',
    'orderEventsTopic',
    'orderEventsTopicName',
    'orderEvents',
    'eventsTopic',
    'ordersTopic',
    'topic',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);

  return (
    readString(topics, [
      'orderEvents',
      'orderEventsTopic',
      'orders',
      'events',
    ]) ??
    readEnvironment('KAFKA_ORDER_EVENTS_TOPIC') ??
    readEnvironment('KAFKA_TOPIC') ??
    'order-events'
  );
}

function resolveDeadLetterTopic(
  config: unknown,
  sourceTopic: string,
): string {
  if (typeof config === 'string' && config.trim().length > 0) {
    return config.trim();
  }

  const direct = readString(config, [
    'deadLetterTopic',
    'deadLetterTopicName',
    'dltTopic',
    'orderEventsDeadLetterTopic',
    'deadLetter',
  ]);

  if (direct) {
    return direct;
  }

  const topics = asRecord(asRecord(config)?.topics);
  const nested = readString(topics, [
    'deadLetter',
    'deadLetterTopic',
    'dlt',
    'orderEventsDeadLetter',
  ]);

  if (nested) {
    return nested;
  }

  return readEnvironment('KAFKA_DEAD_LETTER_TOPIC') ?? `${sourceTopic}.dlt`;
}

function parsePayload(payload: unknown): { parsed: unknown; raw?: string } {
  if (typeof payload === 'string') {
    try {
      return { parsed: JSON.parse(payload), raw: payload };
    } catch {
      return { parsed: payload, raw: payload };
    }
  }

  if (payload instanceof Uint8Array) {
    return parsePayload(Buffer.from(payload).toString('utf8'));
  }

  return { parsed: payload };
}

function toJsonSafe(value: unknown): unknown {
  const seen = new WeakSet<object>();

  try {
    const serialized = JSON.stringify(value, (_key, current: unknown) => {
      if (typeof current === 'bigint') {
        return current.toString();
      }

      if (typeof current === 'object' && current !== null) {
        if (seen.has(current)) {
          return '[Circular]';
        }
        seen.add(current);
      }

      return current;
    });

    return serialized === undefined ? null : JSON.parse(serialized);
  } catch {
    return '[Payload no serializable]';
  }
}

function serializeError(
  error: unknown,
  includeStack: boolean,
): Record<string, unknown> | undefined {
  if (error === undefined || error === null) {
    return undefined;
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      ...(includeStack && error.stack !== undefined
        ? { stack: error.stack }
        : {}),
    };
  }

  if (typeof error === 'string') {
    return { message: error };
  }

  return { message: describeError(error), detail: toJsonSafe(error) };
}

function sanitizeHeader(value: string): string {
  const sanitized = value.replace(/[\r\n]+/g, ' ').trim();
  return sanitized.length > 500 ? `${sanitized.slice(0, 497)}...` : sanitized;
}

@Injectable()
export class KafkaOrderEventDeadLetter {
  private readonly logger = new Logger(KafkaOrderEventDeadLetter.name);
  private readonly deadLetterTopic: string;
  private readonly sourceTopic: string;
  private readonly includeErrorStack: boolean;

  constructor(
    private readonly producer: KafkaProducer,
    @Optional()
    @Inject(KAFKA_ORDER_EVENT_DEAD_LETTER_CONFIG)
    config?: KafkaOrderEventDeadLetterConfig,
  ) {
    this.sourceTopic = resolveSourceTopic(config);
    this.deadLetterTopic = resolveDeadLetterTopic(config, this.sourceTopic);
    this.includeErrorStack =
      readBoolean(config, ['includeErrorStack']) ?? true;
  }

  /**
   * Publica el mensaje fallido conservando payload original, motivo y
   * metadatos de ubicación. Si el producer falla se propaga el error para
   * que el consumidor no confirme el offset y el mensaje pueda reintentarse.
   */
  async publish(
    record: OrderEventDeadLetterRecord,
    reason?: string,
    error?: unknown,
  ): Promise<void> {
    if (!this.producer || typeof this.producer.publish !== 'function') {
      throw new TypeError(
        'El dead-letter requiere un productor Kafka operativo.',
      );
    }

    const failedAt = new Date().toISOString();
    const message = this.normalize(record, reason, error);
    const { parsed } = parsePayload(message.payload);
    const payload = this.buildPayload(message, parsed, failedAt);
    const key = this.resolvePartitionKey(message, parsed);
    const producerRecord = createKafkaProducerRecord({
      topic: this.deadLetterTopic,
      key,
      payload,
      headers: this.buildHeaders(message, failedAt),
      timestamp: failedAt,
    });

    try {
      await this.producer.publish(producerRecord);
    } catch (publishError) {
      this.logger.error(
        `No se pudo publicar en dead-letter ${this.deadLetterTopic} el mensaje ${message.topic}/${message.partition}@${message.offset}: ${describeError(publishError)}`,
      );
      throw new OrderEventDeadLetterPublishError(
        this.deadLetterTopic,
        publishError,
      );
    }

    this.logger.warn(
      `Mensaje ${message.topic}/${message.partition}@${message.offset} derivado a ${this.deadLetterTopic}: ${message.reason}`,
    );
  }

  async send(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async write(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async deadLetter(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async handle(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  async emit(record: OrderEventDeadLetterRecord): Promise<void> {
    await this.publish(record);
  }

  private normalize(
    record: OrderEventDeadLetterRecord,
    reason?: string,
    error?: unknown,
  ): NormalizedDeadLetterMessage {
    const source = asRecord(record) ?? {};
    const payloadCandidate =
      source.payload ?? source.value ?? source.body ?? source.data;
    const rawPayload = this.extractRawPayload(payloadCandidate);
    const rawKey = source.key ?? source.messageKey;

    return {
      topic:
        readString(source, ['topic', 'originalTopic', 'sourceTopic']) ??
        this.sourceTopic,
      partition: typeof source.partition === 'number' ? source.partition : 0,
      offset: readString(source, ['offset']) ?? '0',
      key: this.normalizeKey(rawKey),
      payload: payloadCandidate,
      ...(rawPayload !== undefined ? { rawPayload } : {}),
      reason:
        reason ??
        readString(source, ['reason', 'detail', 'errorMessage', 'message']) ??
        'unknown',
      error: error ?? source.error,
      headers: asRecord(source.headers),
      timestamp: readString(source, ['timestamp', 'occurredAt']),
      metadata: asRecord(source.metadata),
    };
  }

  private extractRawPayload(payload: unknown): string | undefined {
    if (typeof payload === 'string') {
      return payload;
    }

    if (payload instanceof Uint8Array) {
      return Buffer.from(payload).toString('utf8');
    }

    return undefined;
  }

  private normalizeKey(key: unknown): string | null {
    if (typeof key === 'string') {
      return key;
    }

    if (key instanceof Uint8Array) {
      return Buffer.from(key).toString('utf8');
    }

    return null;
  }

  private buildPayload(
    message: NormalizedDeadLetterMessage,
    parsedPayload: unknown,
    failedAt: string,
  ): Record<string, unknown> {
    const payloadRecord = asRecord(parsedPayload);

    return {
      eventId: readString(payloadRecord, ['eventId']) ?? null,
      orderId: readString(payloadRecord, ['orderId']) ?? null,
      sourceTopic: message.topic,
      sourcePartition: message.partition,
      sourceOffset: message.offset,
      sourceKey: message.key,
      payload: toJsonSafe(parsedPayload),
      rawPayload: message.rawPayload ?? null,
      reason: message.reason,
      error: serializeError(message.error, this.includeErrorStack) ?? null,
      headers:
        message.headers !== undefined ? toJsonSafe(message.headers) : null,
      timestamp: message.timestamp ?? null,
      metadata: {
        ...(message.metadata ?? {}),
        sourceTopic: message.topic,
        deadLetterTopic: this.deadLetterTopic,
        failedAt,
      },
      failedAt,
    };
  }

  private buildHeaders(
    message: NormalizedDeadLetterMessage,
    failedAt: string,
  ): Record<string, string> {
    const headers: Record<string, string> = {
      'x-dead-letter-reason': sanitizeHeader(message.reason),
      'x-dead-letter-topic': this.deadLetterTopic,
      'x-dead-letter-failed-at': failedAt,
      'x-original-topic': message.topic,
      'x-original-partition': String(message.partition),
      'x-original-offset': message.offset,
    };

    if (message.key !== null && message.key.trim().length > 0) {
      headers['x-original-key'] = sanitizeHeader(message.key);
    }

    return headers;
  }

  private resolvePartitionKey(
    message: NormalizedDeadLetterMessage,
    parsedPayload: unknown,
  ): string {
    if (message.key !== null && message.key.trim().length > 0) {
      return message.key.trim();
    }

    const payloadRecord = asRecord(parsedPayload);
    const orderId = readString(payloadRecord, ['orderId']);

    if (orderId) {
      return orderId;
    }

    const eventId = readString(payloadRecord, ['eventId']);

    if (eventId) {
      return eventId;
    }

    return `${message.topic}:${message.partition}:${message.offset}`;
  }
}

// === ARCHIVO: api/src/interfaces/http/dto/publish-order-event.request.ts ===
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

// Normaliza textos de entrada para que espacios en blanco no pasen como valores válidos.
const trimValue = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Cuerpo aceptado por POST /orders/events.
 *
 * orderId y status son obligatorios; el resto son metadatos opcionales que el
 * controller completa con valores por defecto (eventId generado, fecha actual
 * y version 0) antes de construir el OrderEvent de dominio.
 */
export class PublishOrderEventRequest {
  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  orderId: string;

  @Transform(trimValue)
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  status: string;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  eventId?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  version?: number;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  occurredAt?: string;

  @Transform(trimValue)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

// === ARCHIVO: api/src/interfaces/http/order-events.controller.ts ===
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

// === ARCHIVO: api/src/domain/ports/order-state-repository.port.ts ===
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

// === ARCHIVO: api/src/domain/ports/order-realtime-publisher.port.ts ===
import type { OrderState } from '../models/order-state.model';

/**
 * Puerto de salida hacia el mecanismo de difusión en tiempo real.
 *
 * Recibe exclusivamente estados que ya fueron persistidos. La publicación
 * no forma parte de la transacción del repositorio: si el adaptador falla,
 * el estado sigue siendo la fuente de verdad y puede recuperarse por HTTP.
 */
export abstract class OrderRealtimePublisher {
  abstract publish(state: OrderState): Promise<void> | void;
}

export type OrderRealtimePublisherPort = OrderRealtimePublisher;

export const ORDER_REALTIME_PUBLISHER = OrderRealtimePublisher;
export const ORDER_REALTIME_PUBLISHER_PORT = OrderRealtimePublisher;

// === ARCHIVO: api/src/domain/ports/order-updates-stream.port.ts ===
import type { OrderRealtimeEvent } from '../models/order-realtime-event.model';

export type OrderUpdatesListener = (
  event: OrderRealtimeEvent,
) => void;

export type OrderUpdatesUnsubscribe = () => void;

/**
 * Puerto de suscripción para los adaptadores de entrada en tiempo real.
 *
 * Cada suscripción es independiente. La función devuelta debe ser
 * idempotente y liberar al suscriptor sin afectar a los demás consumidores.
 */
export abstract class OrderUpdatesStream {
  abstract subscribe(
    listener: OrderUpdatesListener,
  ): OrderUpdatesUnsubscribe;
}

export type OrderUpdatesStreamPort = OrderUpdatesStream;

export const ORDER_UPDATES_STREAM = OrderUpdatesStream;
export const ORDER_UPDATES_STREAM_PORT = OrderUpdatesStream;

// === ARCHIVO: api/src/infrastructure/persistence/in-memory-order-state.repository.ts ===
import { AsyncLocalStorage } from 'node:async_hooks';

import { Injectable } from '@nestjs/common';

import {
  createOrderState,
  type OrderState,
  type OrderStateSnapshot,
} from '../../domain/models/order-state.model';
import type { OrderStateRepository } from '../../domain/ports/order-state-repository.port';

export type OrderStateRepositoryContract = OrderStateRepository;

export interface ProcessedOrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly processedAt: string;
}

export class OrderEventOwnershipError extends Error {
  readonly eventId: string;
  readonly orderId: string;
  readonly processedByOrderId: string;

  constructor(eventId: string, orderId: string, processedByOrderId: string) {
    super(
      `Event ${eventId} was already processed for order ${processedByOrderId} and cannot be applied to order ${orderId}.`,
    );
    this.name = 'OrderEventOwnershipError';
    this.eventId = eventId;
    this.orderId = orderId;
    this.processedByOrderId = processedByOrderId;
  }
}

/**
 * Adaptador de persistencia local. Mantiene snapshots inmutables, descarta
 * escrituras obsoletas y serializa las operaciones de una misma orden.
 */
@Injectable()
export class InMemoryOrderStateRepository {
  [key: string]: any;

  private readonly states = new Map<string, OrderStateSnapshot>();
  private readonly processedEvents = new Map<string, ProcessedOrderEvent>();
  private readonly orderTails = new Map<string, Promise<void>>();
  private readonly activeLocks = new Map<string, symbol>();
  private readonly lockContext = new AsyncLocalStorage<
    ReadonlyMap<string, symbol>
  >();

  async findByOrderId(orderId: string): Promise<any> {
    return this.snapshotOf(orderId) ?? null;
  }

  async getByOrderId(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findById(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findOne(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async get(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async find(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async getOrderState(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findStateByOrderId(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async getSnapshot(orderId: string): Promise<any> {
    return this.findByOrderId(orderId);
  }

  async findAll(): Promise<OrderStateSnapshot[]> {
    return Array.from(this.states.values(), (state) => this.clone(state));
  }

  async list(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async listAll(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async listOrderStates(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async getAll(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async snapshots(): Promise<OrderStateSnapshot[]> {
    return this.findAll();
  }

  async save(state: OrderState): Promise<any> {
    const next = this.normalize(state);

    return this.runExclusive(next.orderId, async () =>
      this.applyVersioned(next),
    );
  }

  async saveState(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async saveSnapshot(state: OrderStateSnapshot): Promise<any> {
    return this.save(state);
  }

  async upsert(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async store(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async persist(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async set(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async update(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async updateState(state: OrderState): Promise<any> {
    return this.save(state);
  }

  async compareAndSet(
    orderId: string,
    expectedVersion: number | null | undefined,
    state: OrderState,
  ): Promise<boolean> {
    const next = this.normalize(state);

    if (next.orderId !== orderId) {
      return false;
    }

    return this.runExclusive(orderId, async () => {
      const current = this.states.get(orderId);

      if (expectedVersion === null || expectedVersion === undefined) {
        if (current !== undefined) {
          return false;
        }
      } else if (
        current === undefined ||
        current.version !== expectedVersion
      ) {
        return false;
      }

      if (current !== undefined && next.version <= current.version) {
        return false;
      }

      this.assertEventOwnership(next.lastEventId, next.orderId);
      this.commit(next);
      return true;
    });
  }

  async saveIfVersionMatches(
    orderId: string,
    expectedVersion: number | null | undefined,
    state: OrderState,
  ): Promise<boolean> {
    return this.compareAndSet(orderId, expectedVersion, state);
  }

  async updateAtomically(
    orderId: string,
    updater: (
      current: OrderStateSnapshot | undefined,
    ) => OrderState | Promise<OrderState>,
  ): Promise<any> {
    return this.runExclusive(orderId, async () => {
      const current = this.states.get(orderId);
      const candidate = await updater(
        current === undefined ? undefined : this.clone(current),
      );

      if (candidate === undefined || candidate === null) {
        if (current === undefined) {
          throw new TypeError(
            `The atomic updater for order ${orderId} did not produce a state.`,
          );
        }
        return this.clone(current);
      }

      const next = this.normalize(candidate);

      if (next.orderId !== orderId) {
        throw new TypeError(
          `The atomic updater returned state for ${next.orderId} while processing ${orderId}.`,
        );
      }

      return this.applyVersioned(next);
    });
  }

  async applyAtomically(
    orderId: string,
    updater: (
      current: OrderStateSnapshot | undefined,
    ) => OrderState | Promise<OrderState>,
  ): Promise<any> {
    return this.updateAtomically(orderId, updater);
  }

  async withOrderLock<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.runExclusive(orderId, operation);
  }

  async runExclusive<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, operation);
  }

  async runAtomically<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, operation);
  }

  async withTransaction<T>(
    orderId: string,
    operation: (
      repository: InMemoryOrderStateRepository,
    ) => T | Promise<T>,
  ): Promise<T> {
    return this.acquireOrderLock(orderId, () => operation(this));
  }

  async isEventProcessed(eventId: string): Promise<any> {
    return this.processedEvents.has(eventId);
  }

  async hasProcessedEvent(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async wasEventProcessed(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async hasEventBeenProcessed(eventId: string): Promise<any> {
    return this.isEventProcessed(eventId);
  }

  async markEventProcessed(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    const normalizedEventId = eventId.trim();

    if (!normalizedEventId) {
      throw new TypeError('A processed event requires a non-empty eventId.');
    }

    const existing = this.processedEvents.get(normalizedEventId);

    if (existing !== undefined) {
      return false;
    }

    this.processedEvents.set(
      normalizedEventId,
      Object.freeze({
        eventId: normalizedEventId,
        orderId: orderId?.trim() ?? '',
        processedAt: new Date().toISOString(),
      }),
    );

    return true;
  }

  async registerProcessedEvent(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async recordProcessedEvent(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async markEventAsProcessed(
    eventId: string,
    orderId?: string,
  ): Promise<any> {
    return this.markEventProcessed(eventId, orderId);
  }

  async getProcessedEvent(
    eventId: string,
  ): Promise<ProcessedOrderEvent | undefined> {
    const record = this.processedEvents.get(eventId);
    return record === undefined ? undefined : { ...record };
  }

  async getProcessedEventIds(): Promise<string[]> {
    return Array.from(this.processedEvents.keys());
  }

  async exists(orderId: string): Promise<boolean> {
    return this.states.has(orderId);
  }

  async count(): Promise<number> {
    return this.states.size;
  }

  async delete(orderId: string): Promise<boolean> {
    return this.runExclusive(orderId, async () => this.states.delete(orderId));
  }

  async remove(orderId: string): Promise<boolean> {
    return this.delete(orderId);
  }

  async clear(): Promise<void> {
    await Promise.all(Array.from(this.orderTails.values()));
    this.states.clear();
    this.processedEvents.clear();
  }

  async reset(): Promise<void> {
    return this.clear();
  }

  private normalize(state: OrderState): OrderStateSnapshot {
    return createOrderState({
      orderId: state.orderId,
      status: state.status,
      version: state.version,
      lastEventId: state.lastEventId,
      updatedAt: state.updatedAt,
      ...(state.note !== undefined ? { note: state.note } : {}),
    });
  }

  private clone(state: OrderState): OrderStateSnapshot {
    return this.normalize(state);
  }

  private snapshotOf(orderId: string): OrderStateSnapshot | undefined {
    const state = this.states.get(orderId);
    return state === undefined ? undefined : this.clone(state);
  }

  private applyVersioned(next: OrderStateSnapshot): OrderStateSnapshot {
    const current = this.states.get(next.orderId);

    this.assertEventOwnership(next.lastEventId, next.orderId);

    if (current === undefined) {
      return this.commit(next);
    }

    if (current.lastEventId === next.lastEventId) {
      this.recordProcessed(next.lastEventId, next.orderId);
      return this.clone(current);
    }

    if (this.processedEvents.has(next.lastEventId)) {
      return this.clone(current);
    }

    // Una versión anterior o repetida nunca reemplaza el snapshot vigente.
    if (next.version <= current.version) {
      this.recordProcessed(next.lastEventId, next.orderId);
      return this.clone(current);
    }

    return this.commit(next);
  }

  private commit(next: OrderStateSnapshot): OrderStateSnapshot {
    const snapshot = this.clone(next);

    this.states.set(snapshot.orderId, snapshot);
    this.recordProcessed(snapshot.lastEventId, snapshot.orderId);

    return this.clone(snapshot);
  }

  private assertEventOwnership(eventId: string, orderId: string): void {
    const processed = this.processedEvents.get(eventId);

    if (processed !== undefined && processed.orderId !== orderId) {
      throw new OrderEventOwnershipError(
        eventId,
        orderId,
        processed.orderId,
      );
    }
  }

  private recordProcessed(eventId: string, orderId: string): void {
    if (this.processedEvents.has(eventId)) {
      return;
    }

    this.processedEvents.set(
      eventId,
      Object.freeze({
        eventId,
        orderId,
        processedAt: new Date().toISOString(),
      }),
    );
  }

  private async acquireOrderLock<T>(
    orderId: string,
    operation: () => T | Promise<T>,
  ): Promise<T> {
    const heldLocks = this.lockContext.getStore();
    const heldToken = heldLocks?.get(orderId);

    // Las operaciones compuestas pueden reutilizar el bloqueo de su orden.
    if (
      heldToken !== undefined &&
      this.activeLocks.get(orderId) === heldToken
    ) {
      return operation();
    }

    const previous = this.orderTails.get(orderId) ?? Promise.resolve();
    let release: () => void = () => undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const tail = previous.then(() => gate);

    this.orderTails.set(orderId, tail);
    await previous.catch(() => undefined);

    const token = Symbol(orderId);
    const nextContext = new Map(heldLocks ?? []);
    nextContext.set(orderId, token);
    this.activeLocks.set(orderId, token);

    try {
      return await this.lockContext.run(nextContext, operation);
    } finally {
      if (this.activeLocks.get(orderId) === token) {
        this.activeLocks.delete(orderId);
      }

      release();

      if (this.orderTails.get(orderId) === tail) {
        this.orderTails.delete(orderId);
      }
    }
  }
}

// === ARCHIVO: api/src/interfaces/http/order-status.controller.ts ===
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

// === ARCHIVO: api/src/main.ts ===
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

const DEFAULT_PORT = 3000;
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:4200',
  'http://127.0.0.1:4200',
];

function resolvePort(): number {
  const configured = process.env.PORT?.trim();

  if (!configured) {
    return DEFAULT_PORT;
  }

  const parsed = Number(configured);

  return Number.isInteger(parsed) && parsed > 0 && parsed < 65536
    ? parsed
    : DEFAULT_PORT;
}

function resolveCorsOrigins(): string[] {
  const configured =
    process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN ?? '';
  const origins = configured
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : DEFAULT_CORS_ORIGINS;
}

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = resolveCorsOrigins();

  // Las rutas se publican en la raíz para respetar el contrato compartido:
  // POST /orders/events, GET /orders, GET /orders/:orderId y GET /orders/stream.
  app.enableCors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Accept',
      'Authorization',
      'Cache-Control',
      'Last-Event-ID',
    ],
    maxAge: 600,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Nest propaga las señales a los hooks de cierre de módulos y proveedores.
  app.enableShutdownHooks();

  const port = resolvePort();
  await app.listen(port, '0.0.0.0');

  logger.log(
    'Order events API listening on http://localhost:' + port,
  );
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  const detail =
    error instanceof Error ? error.stack ?? error.message : String(error);

  logger.error('The API could not be started: ' + detail);
  process.exitCode = 1;
});

// === ARCHIVO: api/src/app.module.ts ===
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

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-shell">
      <header class="app-header">
        <h1>{{ title() }}</h1>
        <p class="app-subtitle">Panel de seguimiento de pedidos en tiempo real</p>
      </header>
      <main class="app-content">
        <p>La aplicacion esta lista para montar la vista de pedidos en vivo.</p>
      </main>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        color: #1f2933;
        background-color: #f5f7fa;
      }

      .app-shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      .app-header {
        padding: 1.5rem 2rem;
        background-color: #1f2933;
        color: #ffffff;
      }

      .app-header h1 {
        margin: 0;
        font-size: 1.5rem;
      }

      .app-subtitle {
        margin: 0.25rem 0 0;
        font-size: 0.95rem;
        opacity: 0.85;
      }

      .app-content {
        flex: 1;
        padding: 2rem;
      }
    `,
  ],
})
export class AppComponent {
  protected readonly title = signal('Pedidos en vivo');
}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/core/config/api-base-url.ts ===
/**
 * Punto único de configuración HTTP del navegador.
 * La URL es pública y no contiene credenciales, configuración de Kafka ni secretos.
 */
export const API_BASE_URL = 'http://localhost:3000/api' as const;
export const ORDERS_API_PATH = '/orders';
export const ORDER_UPDATES_STREAM_PATH = '/orders/stream';

export function buildApiUrl(path: string): string {
  const baseUrl = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = path.trim();

  if (normalizedPath.length === 0 || normalizedPath === '/') {
    return baseUrl;
  }

  return baseUrl + (normalizedPath.startsWith('/') ? normalizedPath : '/' + normalizedPath);
}

export function buildOrderApiUrl(orderId: string): string {
  const normalizedOrderId = orderId.trim();

  if (normalizedOrderId.length === 0) {
    throw new Error('orderId must not be empty when building an order URL.');
  }

  return ORDERS_API_URL + '/' + encodeURIComponent(normalizedOrderId);
}

export const ORDERS_API_URL = buildApiUrl(ORDERS_API_PATH);
export const ORDER_UPDATES_STREAM_URL = buildApiUrl(ORDER_UPDATES_STREAM_PATH);

// === ARCHIVO: client/src/app/core/models/order-view.model.ts ===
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

// === ARCHIVO: client/src/app/core/models/order-realtime-event.model.ts ===
import {
  isNonEmptyString,
  isOptionalString,
  isValidTimestamp,
  isValidVersion,
} from './order-view.model';
import type { OrderView } from './order-view.model';

export interface OrderRealtimeEvent {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  updatedAt: string;
  note?: string;
}

export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: string;
  version: number;
  occurredAt: string;
  note?: string;
}

export interface PublishOrderEventRequest {
  orderId: string;
  status: string;
  eventId?: string;
  version?: number;
  occurredAt?: string;
  note?: string;
}

export function isOrderRealtimeEvent(value: unknown): value is OrderRealtimeEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['eventId']) &&
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    isValidVersion(value['version']) &&
    isValidTimestamp(value['updatedAt']) &&
    isOptionalString(value['note'])
  );
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['eventId']) &&
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    isValidVersion(value['version']) &&
    isValidTimestamp(value['occurredAt']) &&
    isOptionalString(value['note'])
  );
}

export function isPublishOrderEventRequest(
  value: unknown,
): value is PublishOrderEventRequest {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidEventId =
    value['eventId'] === undefined || isNonEmptyString(value['eventId']);
  const hasValidVersion =
    value['version'] === undefined || isValidVersion(value['version']);
  const hasValidOccurredAt =
    value['occurredAt'] === undefined || isValidTimestamp(value['occurredAt']);

  return (
    isNonEmptyString(value['orderId']) &&
    isNonEmptyString(value['status']) &&
    hasValidEventId &&
    hasValidVersion &&
    hasValidOccurredAt &&
    isOptionalString(value['note'])
  );
}

/**
 * Convierte un evento SSE en el estado visible sin perder el identificador
 * del último evento aplicado a la orden.
 */
export function realtimeEventToOrderView(event: OrderRealtimeEvent): OrderView {
  return {
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    lastEventId: event.eventId,
    updatedAt: event.updatedAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: client/src/app/core/ports/orders-realtime.port.ts ===
import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { OrderView } from '../models/order-view.model';
import type {
  OrderEvent,
  OrderRealtimeEvent,
  PublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import { HttpOrdersRealtimeAdapter } from '../services/http-orders-realtime.adapter';

/**
 * Contrato de acceso del navegador a las órdenes.
 * Los consumidores dependen de este puerto y no de fetch o EventSource.
 */
@Injectable({
  providedIn: 'root',
  useFactory: () => inject(HttpOrdersRealtimeAdapter),
})
export abstract class OrdersRealtimePort {
  abstract publishOrderEvent(
    request: PublishOrderEventRequest,
  ): Observable<OrderEvent>;

  abstract listOrderStates(): Observable<OrderView[]>;

  abstract getOrderState(orderId: string): Observable<OrderView>;

  abstract streamOrderUpdates(): Observable<OrderRealtimeEvent>;
}

export const ORDERS_REALTIME_PORT = new InjectionToken<OrdersRealtimePort>(
  'ORDERS_REALTIME_PORT',
  {
    providedIn: 'root',
    factory: () => inject(OrdersRealtimePort),
  },
);

// === ARCHIVO: client/src/app/core/services/http-orders-realtime.adapter.ts ===
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  buildOrderApiUrl,
  ORDERS_API_URL,
  ORDER_UPDATES_STREAM_URL,
} from '../config/api-base-url';
import {
  copyOrderView,
  isNonEmptyString,
  isOrderView,
  isOrderViewArray,
} from '../models/order-view.model';
import type { OrderView } from '../models/order-view.model';
import {
  isOrderEvent,
  isOrderRealtimeEvent,
  isPublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import type {
  OrderEvent,
  OrderRealtimeEvent,
  PublishOrderEventRequest,
} from '../models/order-realtime-event.model';
import type { OrdersRealtimePort } from '../ports/orders-realtime.port';

type HttpMethod = 'GET' | 'POST';

export class OrdersRealtimeApiError extends Error {
  override readonly name = 'OrdersRealtimeApiError';

  constructor(
    message: string,
    readonly httpStatus?: number,
  ) {
    super(message);
  }
}

/**
 * Adaptador de infraestructura del navegador: REST mediante fetch y
 * actualizaciones SSE mediante EventSource. Ningún payload se emite sin validar.
 */
@Injectable({ providedIn: 'root' })
export class HttpOrdersRealtimeAdapter implements OrdersRealtimePort {
  publishOrderEvent(
    request: PublishOrderEventRequest,
  ): Observable<OrderEvent> {
    if (!isPublishOrderEventRequest(request)) {
      return throwError(
        () => new OrdersRealtimeApiError('The order event request is invalid.'),
      );
    }

    const payload: PublishOrderEventRequest = {
      orderId: request.orderId.trim(),
      status: request.status.trim(),
      ...(request.eventId !== undefined
        ? { eventId: request.eventId.trim() }
        : {}),
      ...(request.version !== undefined ? { version: request.version } : {}),
      ...(request.occurredAt !== undefined
        ? { occurredAt: request.occurredAt }
        : {}),
      ...(request.note !== undefined ? { note: request.note } : {}),
    };

    return this.requestJson('POST', ORDERS_API_URL, payload).pipe(
      map((response: unknown) => {
        if (!isOrderEvent(response)) {
          throw invalidPayloadError('order event');
        }

        return copyOrderEvent(response);
      }),
    );
  }

  listOrderStates(): Observable<OrderView[]> {
    return this.requestJson('GET', ORDERS_API_URL).pipe(
      map((response: unknown) => {
        if (!isOrderViewArray(response)) {
          throw invalidPayloadError('order snapshot');
        }

        return response.map((order: OrderView) => copyOrderView(order));
      }),
    );
  }

  getOrderState(orderId: string): Observable<OrderView> {
    if (!isNonEmptyString(orderId)) {
      return throwError(
        () => new OrdersRealtimeApiError('A non-empty orderId is required.'),
      );
    }

    return this.requestJson('GET', buildOrderApiUrl(orderId)).pipe(
      map((response: unknown) => {
        if (!isOrderView(response)) {
          throw invalidPayloadError('order state');
        }

        return copyOrderView(response);
      }),
    );
  }

  streamOrderUpdates(): Observable<OrderRealtimeEvent> {
    return new Observable<OrderRealtimeEvent>((subscriber) => {
      const eventSource = new EventSource(ORDER_UPDATES_STREAM_URL);
      const eventNames = [
        'message',
        'order',
        'order-update',
        'order-updated',
        'order-event',
        'order-state',
      ] as const;
      let active = true;

      const handleEvent = (event: Event): void => {
        if (!active) {
          return;
        }

        const messageEvent = event as MessageEvent<unknown>;

        if (typeof messageEvent.data !== 'string') {
          console.warn('[OrdersRealtime] Ignored an SSE event without text data.');
          return;
        }

        let payload: unknown;

        try {
          payload = JSON.parse(messageEvent.data) as unknown;
        } catch {
          console.warn('[OrdersRealtime] Ignored an SSE event with malformed JSON.');
          return;
        }

        if (!isOrderRealtimeEvent(payload)) {
          console.warn('[OrdersRealtime] Ignored an SSE event with an invalid payload.');
          return;
        }

        subscriber.next(copyRealtimeEvent(payload));
      };

      const handleError = (): void => {
        if (!active) {
          return;
        }

        active = false;
        eventSource.close();
        subscriber.error(
          new OrdersRealtimeApiError(
            'The realtime connection was interrupted. Retry to rebuild the subscription.',
          ),
        );
      };

      for (const eventName of eventNames) {
        eventSource.addEventListener(eventName, handleEvent);
      }

      eventSource.onerror = handleError;

      return () => {
        active = false;
        eventSource.onerror = null;

        for (const eventName of eventNames) {
          eventSource.removeEventListener(eventName, handleEvent);
        }

        eventSource.close();
      };
    });
  }

  private requestJson(
    method: HttpMethod,
    url: string,
    body?: unknown,
  ): Observable<unknown> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    const requestInit: RequestInit = {
      method,
      headers,
      cache: 'no-store',
      credentials: 'omit',
    };

    if (body !== undefined) {
      try {
        requestInit.body = JSON.stringify(body);
        headers['Content-Type'] = 'application/json';
      } catch {
        return throwError(
          () => new OrdersRealtimeApiError('The request body could not be serialized.'),
        );
      }
    }

    return new Observable<unknown>((subscriber) => {
      const abortController = new AbortController();
      requestInit.signal = abortController.signal;

      fetch(url, requestInit)
        .then(async (response: Response) => {
          const rawBody = await response.text();
          let payload: unknown;

          if (rawBody.trim().length > 0) {
            try {
              payload = JSON.parse(rawBody) as unknown;
            } catch {
              throw new OrdersRealtimeApiError(
                'The orders API returned malformed JSON.',
                response.status,
              );
            }
          }

          if (!response.ok) {
            throw new OrdersRealtimeApiError(
              buildHttpErrorMessage(response.status, payload),
              response.status,
            );
          }

          if (payload === undefined) {
            throw new OrdersRealtimeApiError(
              'The orders API returned an empty response.',
              response.status,
            );
          }

          subscriber.next(payload);
          subscriber.complete();
        })
        .catch((error: unknown) => {
          if (abortController.signal.aborted) {
            return;
          }

          subscriber.error(normalizeAdapterError(error));
        });

      return () => abortController.abort();
    });
  }
}

function invalidPayloadError(resource: string): OrdersRealtimeApiError {
  return new OrdersRealtimeApiError(
    'The orders API returned an invalid ' + resource + ' payload.',
  );
}

function copyOrderEvent(event: OrderEvent): OrderEvent {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    occurredAt: event.occurredAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function copyRealtimeEvent(event: OrderRealtimeEvent): OrderRealtimeEvent {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    version: event.version,
    updatedAt: event.updatedAt,
    ...(event.note !== undefined ? { note: event.note } : {}),
  };
}

function buildHttpErrorMessage(status: number, payload: unknown): string {
  if (typeof payload === 'object' && payload !== null && 'message' in payload) {
    const message = (payload as { message?: unknown }).message;

    if (typeof message === 'string' && message.trim().length > 0) {
      return 'Orders API request failed (HTTP ' + status + '): ' + message;
    }
  }

  return 'Orders API request failed with HTTP ' + status + '.';
}

function normalizeAdapterError(error: unknown): OrdersRealtimeApiError {
  if (error instanceof OrdersRealtimeApiError) {
    return error;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return new OrdersRealtimeApiError(error.message);
  }

  return new OrdersRealtimeApiError(
    'An unexpected error occurred while communicating with the orders API.',
  );
}

// === ARCHIVO: client/src/app/shared/components/order-card.component.ts ===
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

// === ARCHIVO: client/src/app/features/orders-live/orders-live.component.ts ===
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

// === ARCHIVO: client/src/app/features/orders-live/orders-live.component.html ===
<section class="orders-live" aria-labelledby="orders-live-title">
  <header class="orders-live__header">
    <div>
      <h1 id="orders-live-title">Estado de las órdenes</h1>
      <p>
        Consulta el último estado conocido y recibe las actualizaciones en tiempo
        real, sin recargar la página.
      </p>
    </div>

    <p
      class="orders-live__connection"
      [attr.data-state]="connectionState()"
      role="status"
      aria-live="polite"
    >
      <span class="orders-live__connection-indicator" aria-hidden="true"></span>
      @if (connectionState() === 'connecting') {
        <span>Conectando con el servicio de órdenes…</span>
      } @else if (connectionState() === 'live') {
        <span>Conexión en vivo</span>
      } @else {
        <span>Conexión interrumpida</span>
      }
    </p>
  </header>

  @if (connectionState() === 'error') {
    <section class="orders-live__error" aria-labelledby="connection-error-title">
      <div role="alert">
        <h2 id="connection-error-title">No pudimos actualizar las órdenes</h2>
        <p>
          {{ errorMessage() || 'Ocurrió un error de comunicación. Puedes volver a intentarlo.' }}
        </p>
      </div>
      <button type="button" (click)="retry()">
        Reintentar conexión
      </button>
      @if (visibleOrders().length > 0) {
        <p>Mientras tanto, se conserva el último estado válido recibido.</p>
      }
    </section>
  }

  @if (invalidEventNotice()) {
    <aside class="orders-live__notice" role="status" aria-live="polite">
      <strong>Se ignoró una actualización inválida.</strong>
      <span>
        {{ invalidEventMessage() || 'El último estado válido de las órdenes se mantiene visible.' }}
      </span>
    </aside>
  }

  <section
    class="orders-live__content"
    aria-labelledby="orders-list-title"
    [attr.aria-busy]="connectionState() === 'connecting'"
  >
    <div class="orders-live__list-header">
      <h2 id="orders-list-title">Órdenes</h2>
      <p>
        {{ visibleOrders().length }}
        {{ visibleOrders().length === 1 ? 'orden visible' : 'órdenes visibles' }}
      </p>
    </div>

    <div class="orders-live__announcer" aria-live="polite" aria-atomic="true">
      @if (connectionState() === 'live') {
        <p>
          Listado sincronizado. Las nuevas versiones de las órdenes aparecerán
          automáticamente.
        </p>
      } @else if (connectionState() === 'connecting') {
        <p>Recuperando el estado más reciente de las órdenes.</p>
      }
    </div>

    @if (visibleOrders().length > 0) {
      <ul
        class="orders-live__list"
        aria-label="Órdenes ordenadas por su actualización más reciente"
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
      >
        @for (order of visibleOrders(); track order.orderId) {
          <li class="orders-live__item">
            <app-order-card [order]="order"></app-order-card>
          </li>
        }
      </ul>
    } @else {
      <div class="orders-live__empty">
        @if (connectionState() === 'connecting') {
          <h3>Cargando órdenes…</h3>
          <p>Estamos recuperando el snapshot inicial del servicio.</p>
        } @else if (connectionState() === 'error') {
          <h3>No hay un estado previo disponible</h3>
          <p>
            Todavía no se recibió un snapshot válido. Reintenta la conexión para
            consultar las órdenes.
          </p>
        } @else {
          <h3>No hay órdenes para mostrar</h3>
          <p>
            La colección está vacía. Cuando se publique un evento, la orden
            aparecerá aquí automáticamente.
          </p>
        }
      </div>
    }
  </section>
</section>

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
