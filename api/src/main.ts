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