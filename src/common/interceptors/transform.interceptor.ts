import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Response } from 'express';

export interface SuccessResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  requestId?: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  SuccessResponse<T>
> {
  private readonly logger = new Logger('TransformInterceptor');

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<SuccessResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = context.switchToHttp().getRequest();
    const requestId = request.headers['x-request-id'] as string;
    const startTime = Date.now();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode;

        const successResponse: SuccessResponse<T> = {
          statusCode,
          message: this.getMessageByStatusCode(statusCode),
          data,
          timestamp: new Date().toISOString(),
          requestId,
        };

        return successResponse;
      }),
      tap(() => {
        const statusCode = response.statusCode;
        const duration = Date.now() - startTime;

        response.setHeader('X-Response-Time', `${duration}ms`);

        // Log pour monitoring
        if (requestId) {
          this.logger.log(
            `[${requestId}] ${request.method} ${request.url} - ${statusCode} (${duration}ms)`,
          );
        }
      }),
    );
  }

  private getMessageByStatusCode(statusCode: number): string {
    const messages: Record<number, string> = {
      200: 'OK',
      201: 'Created',
      202: 'Accepted',
      204: 'No Content',
      400: 'Bad Request',
      401: 'Unauthorized',
      403: 'Forbidden',
      404: 'Not Found',
      409: 'Conflict',
      422: 'Unprocessable Entity',
      500: 'Internal Server Error',
    };

    return messages[statusCode] || 'Success';
  }
}
