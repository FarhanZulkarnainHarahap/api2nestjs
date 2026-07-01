import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = (
    process.env.FRONTEND_URL ?? 'http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(cookieParser());
  app.enableCors({
    origin(
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) {
      const normalizedOrigin = origin?.replace(/\/$/, '');
      const isPortfolioDomain =
        normalizedOrigin === 'https://farhanzulkarnainhrp.com' ||
        normalizedOrigin === 'https://www.farhanzulkarnainhrp.com' ||
        Boolean(normalizedOrigin?.endsWith('.farhanzulkarnainhrp.com'));

      if (
        !normalizedOrigin ||
        allowedOrigins.includes(normalizedOrigin) ||
        isPortfolioDomain
      ) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CALLBACK-TOKEN'],
    optionsSuccessStatus: 204,
  });

  const port = Number(process.env.NEST_PORT ?? process.env.PORT) || 8001;
  await app.listen(port, '0.0.0.0');
  console.info(`NestJS portfolio API listening on port ${port}`);
}

bootstrap();
