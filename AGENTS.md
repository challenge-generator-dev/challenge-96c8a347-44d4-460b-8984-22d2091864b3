# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de API para consumir eventos Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 |
| Patron arquitectonico | Arquitectura hexagonal con puertos y adaptadores: núcleo de aplicación para proyección y difusión, adaptadores Kafka para publicación y consumo, persistencia en memoria intercambiable y adaptadores HTTP/SSE de entrada. |
| Tiempo estimado | 8 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- class-transformer 0.5.1
- class-validator 0.15.1
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del entorno y publicación de eventos**: Entorno de desarrollo configurado y eventos publicados en Kafka.
- **Fase 2 — Consumo de eventos y procesamiento**: Eventos consumidos desde Kafka y estado de las órdenes actualizado.
- **Fase 3 — Exposición de datos y decisiones de diseño**: API de consulta y SSE, vista Angular en vivo y nota de decisiones de diseño vinculada a las piezas y pruebas de la fase.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/infrastructure/kafka/order-event-publisher.ts` — La pieza p1 (publicación de eventos Kafka con particionado y mapeo de errores, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — La pieza p2 (consumo Kafka con confirmación condicionada y tratamiento de poison messages, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-state-projector.ts` — La pieza p3 (proyección idempotente y validación de transiciones de órdenes, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-realtime-hub.ts` — La pieza p4 (difusión de cambios y aislamiento de suscriptores, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/app.module.ts` — absorbida: fuga de la pieza p1
- [ ] `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p6 (estado reactivo y visualización en tiempo real con Angular, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (6)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/infrastructure/kafka/order-event-publisher.ts` — `KafkaProducerPort.send`
      Se invoca `send` sobre `KafkaProducerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.module.ts` — `KafkaConsumerPort.stop`
      Se invoca `stop` sobre `KafkaConsumerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.module.ts` — `KafkaConsumerPort.start`
      Se invoca `start` sobre `KafkaConsumerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.module.ts` — `OrderStateRepository.includes`
      Se invoca `includes` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.module.ts` — `OrderStateRepository.push`
      Se invoca `push` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/app.module.ts` — `OrderStateRepository.map`
      Se invoca `map` sobre `OrderStateRepository`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (49)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/models/order-event.model.ts`
- `api/src/domain/models/order-state.model.ts`
- `api/src/domain/models/order-realtime-event.model.ts`
- `api/src/domain/ports/kafka-producer.port.ts`
- `api/src/domain/ports/kafka-consumer.port.ts`
- `api/src/domain/ports/order-event-handler.port.ts`
- `api/src/infrastructure/kafka/order-event-publisher.ts`
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts`
- `api/src/application/order-state-projector.ts`
- `api/src/application/order-realtime-hub.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/domain/ports/order-event-dead-letter.port.ts`
- `api/src/infrastructure/config/kafka.config.ts`
- `api/src/infrastructure/kafka/kafka-producer.client.ts`
- `api/src/infrastructure/kafka/kafka-consumer.client.ts`
- `api/src/infrastructure/kafka/kafka-order-event-dead-letter.ts`
- `api/src/interfaces/http/dto/publish-order-event.request.ts`
- `api/src/interfaces/http/order-events.controller.ts`
- `api/src/domain/ports/order-state-repository.port.ts`
- `api/src/domain/ports/order-realtime-publisher.port.ts`
- `api/src/domain/ports/order-updates-stream.port.ts`
- `api/src/infrastructure/persistence/in-memory-order-state.repository.ts`
- `api/src/interfaces/http/order-status.controller.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/core/config/api-base-url.ts`
- `client/src/app/core/models/order-view.model.ts`
- `client/src/app/core/models/order-realtime-event.model.ts`
- `client/src/app/core/ports/orders-realtime.port.ts`
- `client/src/app/core/services/http-orders-realtime.adapter.ts`
- `client/src/app/shared/components/order-card.component.ts`
- `client/src/app/features/orders-live/orders-live.component.ts`
- `client/src/app/features/orders-live/orders-live.component.html`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/domain/models` (presente)
- `api/src/domain/ports` (presente)
- `api/src/application` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/persistence` (presente)
- `api/src/interfaces/http` (presente)
- `api/src/interfaces/http/dto` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core/config` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/core/services` (presente)
- `client/src/app/features/orders-live` (presente)
- `client/src/app/shared/components` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal con puertos y adaptadores: núcleo de aplicación para proyección y difusión, adaptadores Kafka para publicación y consumo, persistencia en memoria intercambiable y adaptadores HTTP/SSE de entrada.**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e m7)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
