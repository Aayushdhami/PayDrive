import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  private readonly SILENT_PATHS = ['/favicon.ico', '/favicon.png', '/robots.txt'];

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    // Skip logging for browser noise paths
    if (this.SILENT_PATHS.includes(url)) {
      return next.handle();
    }

    const correlationId = request['correlationId'];
    const userId = request.user?.id || 'anonymous';
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `[${correlationId}] ${method} ${url} - User: ${userId} - Duration: ${duration}ms - Status: Success`,
          );
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          this.logger.error(
            `[${correlationId}] ${method} ${url} - User: ${userId} - Duration: ${duration}ms - Status: Error - Message: ${error.message}`,
          );
        },
      }),
    );
  }
}
