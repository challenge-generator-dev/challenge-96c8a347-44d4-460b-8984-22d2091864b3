# Implementación de API para consumir eventos Kafka

El sistema debe publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real. Los eventos representan el estado de las órdenes en un sistema de comercio electrónico. El sistema debe manejar la publicación y el consumo de eventos, asegurando que los mensajes se reflejen correctamente en la interfaz de usuario.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del entorno y publicación de eventos

**Objetivo:** Configurar el entorno de desarrollo y publicar eventos en un topic Kafka.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Configurar el entorno de desarrollo para trabajar con Kafka.
- Publicar eventos en un topic Kafka que representen el estado de las órdenes.

**Entregable:** Entorno de desarrollo configurado y eventos publicados en Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Considera las mejores prácticas para la configuración de Kafka.
- Piensa en cómo asegurar que los eventos se publiquen correctamente.

</details>

### Fase 2: Consumo de eventos y procesamiento

**Objetivo:** Consumir eventos desde un topic Kafka y procesar los mensajes para actualizar el estado de las órdenes.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Consumir eventos desde un topic Kafka.
- Procesar los mensajes para actualizar el estado de las órdenes en el sistema.

**Entregable:** Eventos consumidos desde Kafka y estado de las órdenes actualizado.

<details>
<summary>Pistas de conocimiento</summary>

- Considera cómo manejar los errores en el consumo de eventos.
- Piensa en cómo asegurar que los mensajes se procesen correctamente.

</details>

### Fase 3: Exposición de datos y decisiones de diseño

**Objetivo:** Exponer los datos procesados a través de una API y tomar decisiones de diseño para mejorar la eficiencia y la escalabilidad del sistema.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Reancla la fase a p4, p5 y p6: primero deben pasar sus pruebas; la documentación complementa la evidencia y no sustituye la implementación.
- Documenta por qué orderId es la clave de partición, cómo escala el grupo de consumidores y por qué el offset se confirma después de una proyección idempotente.
- Compara SSE con polling para este caso y describe la limitación de un hub en memoria al ejecutar varias réplicas de api, proponiendo una alternativa de difusión compartida sin añadir componentes al plan.

**Entregable:** API de consulta y SSE, vista Angular en vivo y nota de decisiones de diseño vinculada a las piezas y pruebas de la fase.

<details>
<summary>Pistas de conocimiento</summary>

- Considera las mejores prácticas para la exposición de datos a través de una API.
- Piensa en cómo mejorar la eficiencia y la escalabilidad del sistema a través de decisiones de diseño.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es un evento en Kafka y cómo se publica?
- **paraQueSirve**: ¿Para qué sirve consumir eventos en tiempo real en un sistema de comercio electrónico?
- **comoSeUsa**: ¿Cómo se consumen y procesan los eventos en Kafka?
- **erroresComunes**: ¿Cuáles son los errores comunes al consumir eventos en Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones de diseño se deben tomar para mejorar la eficiencia y la escalabilidad del sistema al consumir eventos en Kafka?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo para trabajar con Kafka.
- Publicación correcta de eventos en un topic Kafka.
- Consumo correcto de eventos desde un topic Kafka.
- Procesamiento correcto de los mensajes para actualizar el estado de las órdenes.
- Exposición correcta de los datos procesados a través de una API.
- Toma de decisiones de diseño para mejorar la eficiencia y la escalabilidad del sistema.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del entorno y publicación de eventos | publicación de eventos Kafka con particionado y mapeo de errores | `api/src/infrastructure/kafka/order-event-publisher.ts:OrderEventPublisher` | El componente api obtiene broker y topic por configuración y se conecta al Kafka levantado con la plantilla de soporte infra-local, sin convertir esa plantilla en una pieza de práctica.; Un evento válido se publica una sola vez en el topic configurado, usando orderId como clave y conservando eventId, tipo y estado en el payload.; Un evento sin orderId o con un tipo no soportado se rechaza antes de invocar al producer.; Una indisponibilidad del broker se expone como un error de publicación tipado y comprobable con un doble del producer. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Consumo de eventos y procesamiento | consumo Kafka con confirmación condicionada y tratamiento de poison messages | `api/src/infrastructure/kafka/kafka-order-event-consumer.ts:KafkaOrderEventConsumer` | Un mensaje válido se deserializa, se entrega al manejador de eventos y su offset se confirma únicamente después de que el manejador termina correctamente.; Un fallo del manejador impide confirmar el offset para permitir la reentrega; un payload inválido se deriva al puerto de dead-letter y solo se confirma después de que este lo acepta.; La proyección crea y actualiza el estado de una orden mediante transiciones válidas, sin exponer lógica de negocio en el consumidor Kafka.; Los eventId duplicados y los eventos con versión anterior no sobrescriben un estado más reciente ni repiten efectos.; Las pruebas aíslan tanto el cliente Kafka como el repositorio de estados y no requieren un broker real. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Consumo de eventos y procesamiento | proyección idempotente y validación de transiciones de órdenes | `api/src/application/order-state-projector.ts:OrderStateProjector` | Un mensaje válido se deserializa, se entrega al manejador de eventos y su offset se confirma únicamente después de que el manejador termina correctamente.; Un fallo del manejador impide confirmar el offset para permitir la reentrega; un payload inválido se deriva al puerto de dead-letter y solo se confirma después de que este lo acepta.; La proyección crea y actualiza el estado de una orden mediante transiciones válidas, sin exponer lógica de negocio en el consumidor Kafka.; Los eventId duplicados y los eventos con versión anterior no sobrescriben un estado más reciente ni repiten efectos.; Las pruebas aíslan tanto el cliente Kafka como el repositorio de estados y no requieren un broker real. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Exposición de datos y decisiones de diseño | difusión de cambios y aislamiento de suscriptores | `api/src/application/order-realtime-hub.ts:OrderRealtimeHub` | La API devuelve el snapshot y una orden individual, responde 404 para identificadores inexistentes y mantiene un contrato de error estable ante fallos del repositorio.; El endpoint SSE emite los cambios de estado, usa las cabeceras de streaming correctas y libera la suscripción cuando el cliente se desconecta.; La vista Angular carga el snapshot, actualiza una orden sin recargar la página al recibir un evento y conserva los datos ante eventos inválidos o fallos de conexión.; La nota de diseño relaciona particionado, grupo de consumidores, confirmación de offsets, idempotencia, SSE y escalabilidad de la difusión con decisiones observables en las piezas.; Las pruebas de la fase usan puertos y dobles, sin conexiones reales a Kafka, HTTP o EventSource. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Exposición de datos y decisiones de diseño | exposición REST y SSE con mapeo de errores de lectura | — | La API devuelve el snapshot y una orden individual, responde 404 para identificadores inexistentes y mantiene un contrato de error estable ante fallos del repositorio.; El endpoint SSE emite los cambios de estado, usa las cabeceras de streaming correctas y libera la suscripción cuando el cliente se desconecta.; La vista Angular carga el snapshot, actualiza una orden sin recargar la página al recibir un evento y conserva los datos ante eventos inválidos o fallos de conexión.; La nota de diseño relaciona particionado, grupo de consumidores, confirmación de offsets, idempotencia, SSE y escalabilidad de la difusión con decisiones observables en las piezas.; Las pruebas de la fase usan puertos y dobles, sin conexiones reales a Kafka, HTTP o EventSource. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Exposición de datos y decisiones de diseño | estado reactivo y visualización en tiempo real con Angular | `client/src/app/features/orders-live/orders-live.component.ts:OrdersLiveComponent` | La API devuelve el snapshot y una orden individual, responde 404 para identificadores inexistentes y mantiene un contrato de error estable ante fallos del repositorio.; El endpoint SSE emite los cambios de estado, usa las cabeceras de streaming correctas y libera la suscripción cuando el cliente se desconecta.; La vista Angular carga el snapshot, actualiza una orden sin recargar la página al recibir un evento y conserva los datos ante eventos inválidos o fallos de conexión.; La nota de diseño relaciona particionado, grupo de consumidores, confirmación de offsets, idempotencia, SSE y escalabilidad de la difusión con decisiones observables en las piezas.; Las pruebas de la fase usan puertos y dobles, sin conexiones reales a Kafka, HTTP o EventSource. | — | — |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
