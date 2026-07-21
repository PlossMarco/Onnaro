import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, TypeORMError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';

    // TypeORM Database Errors
    if (exception instanceof QueryFailedError) {
      status = HttpStatus.BAD_REQUEST;
      if (exception.message.includes('unique')) {
        message = 'Resource already exists (unique constraint violated)';
        errorCode = 'DUPLICATE_ENTRY';
      } else if (exception.message.includes('foreign key')) {
        message = 'Invalid reference to related resource';
        errorCode = 'INVALID_REFERENCE';
      } else {
        message = 'Database operation failed';
        errorCode = 'DB_ERROR';
      }
    } else if (exception instanceof TypeORMError) {
      message = 'Database error';
      errorCode = 'DB_ERROR';
    }

    // Standard exceptions
    else if (exception instanceof Error) {
      // Validation errors from class-validator
      if (exception.message.includes('validation')) {
        status = HttpStatus.BAD_REQUEST;
        message = exception.message;
        errorCode = 'VALIDATION_ERROR';
      } else {
        message = exception.message || 'Internal server error';
        errorCode = 'ERROR';
      }
      this.logger.error(`Exception: ${exception.message}\n${exception.stack}`);
    }

    this.logger.warn(
      `${request.method} ${request.url} - ${status} - ${message}`,
    );

    response.status(status).json({
      statusCode: status,
      message,
      errorCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV === 'development' && {
        stack: exception instanceof Error ? exception.stack : undefined,
      }),
    });
  }
}
