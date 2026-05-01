import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AllExceptionsFilter } from './filters/http-exception.filter';
import { TransformInterceptor } from './interceptors/transform.interceptor';
import { LoggerWinstonService } from './logger/logger.service';
import { PaginationService } from './services/pagination.service';
import { EmailService } from './services/email.service';
import { AuditService, AuditLog } from './services/audit.service';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, AuditLog])],
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    LoggerWinstonService,
    PaginationService,
    EmailService,
    AuditService,
  ],
  exports: [
    LoggerWinstonService,
    PaginationService,
    EmailService,
    AuditService,
  ],
})
export class CommonModule {}
