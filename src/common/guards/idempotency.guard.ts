import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Inject,
  ConflictException,
} from '@nestjs/common';
import { REDIS_CLIENT } from '../../infrastructure/redis/redis.module';
import Redis from 'ioredis';
import * as crypto from 'crypto';

@Injectable()
export class IdempotencyGuard implements CanActivate {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.header('idempotency-key');

    if (!idempotencyKey) {
      return true; // Skip if no key is provided
    }

    const userId = request.user?.id || 'anonymous';
    const redisKey = `idempotency:${userId}:${idempotencyKey}`;
    
    // Hash the request body to ensure the key is used for the same payload
    const bodyHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(request.body))
      .digest('hex');

    const cached = await this.redis.get(redisKey);

    if (cached) {
      const { hash, response } = JSON.parse(cached);
      if (hash !== bodyHash) {
        throw new ConflictException('Idempotency-Key used with different payload');
      }
      
      // If we have a stored response, we could return it here via an interceptor
      // For now, the guard just prevents concurrent/duplicate execution
      throw new ConflictException('Request with this Idempotency-Key is already processed or processing');
    }

    // Set a temporary "processing" flag in Redis (expires in 1 hour)
    await this.redis.set(redisKey, JSON.stringify({ hash: bodyHash, status: 'processing' }), 'EX', 3600);

    return true;
  }
}
