import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';
import { LoggerWinstonService } from './common/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new LoggerWinstonService();

  // Remplacer le logger par défaut avec Winston
  app.useLogger(logger);

  // Helmet pour la sécurité
  app.use(helmet());

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Prefix global
  app.setGlobalPrefix('api/v1');

  // Swagger documentation
  setupSwagger(app);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(` Application démarrée sur http://localhost:${port}`);
  logger.log(
    ` Documentation Swagger disponible sur http://localhost:${port}/api/docs`,
  );
}

bootstrap().catch((error) => {
  console.error('Erreur au démarrage:', error);
  process.exit(1);
});
