import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { REDIS_CLIENT } from '../../infrastructure/redis/redis.module';
import Redis from 'ioredis';
import * as crypto from 'crypto';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.header('idempotency-key');

    if (!idempotencyKey) {
      return next.handle();
    }

    const userId = request.user?.id || 'anonymous';
    const redisKey = `idempotency:${userId}:${idempotencyKey}`;
    
    const cached = await this.redis.get(redisKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed.status === 'completed') {
        return of(parsed.response);
      }
    }

    const bodyHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(request.body))
      .digest('hex');

    return next.handle().pipe(
      tap(async (response) => {
        await this.redis.set(
          redisKey,
          JSON.stringify({ 
            hash: bodyHash, 
            status: 'completed', 
            response 
          }),
          'EX',
          86400 // Store for 24 hours
        );
      }),
    );
  }
}
