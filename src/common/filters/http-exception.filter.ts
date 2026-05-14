import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

// Paths that generate noise — log as debug, not error
const SILENT_PATHS = ['/favicon.ico', '/favicon.png', '/robots.txt'];

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const correlationId = (request as any)['correlationId'];

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    // Suppress noisy 404s for browser-injected paths
    const isSilentPath = SILENT_PATHS.includes(request.url);
    if (isSilentPath && status === 404) {
      return response.status(404).end();
    }

    // Log 5xx errors as error, 4xx as warn
    const logMsg = `[${correlationId}] ${request.method} ${request.url} - Status: ${status} - Error: ${JSON.stringify(message)}`;
    const stack = exception instanceof Error ? exception.stack : '';

    if (status >= 500) {
      this.logger.error(logMsg, stack);
    } else {
      this.logger.warn(logMsg);
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId,
      message:
        typeof message === 'object' ? (message as any).message : message,
    });
  }
}
