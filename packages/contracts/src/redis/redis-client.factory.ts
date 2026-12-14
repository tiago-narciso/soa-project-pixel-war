import Redis, { RedisOptions } from 'ioredis';
import { IRedisConfig, REDIS_DEFAULT_CONFIG } from './redis-constants';

/**
 * Creates a standard ioredis client instance configured for the microservices mesh.
 */
export function createRedisClient(config?: Partial<IRedisConfig>, options?: RedisOptions): Redis {
  const finalConfig: IRedisConfig = {
    ...REDIS_DEFAULT_CONFIG,
    ...config,
  };

  return new Redis({
    host: finalConfig.host,
    port: finalConfig.port,
    password: finalConfig.password,
    db: finalConfig.db,
    lazyConnect: true,
    maxRetriesPerRequest: 3,
    retryStrategy: (times) => {
      if (times > 5) return null; // do not endlessly hang in dev if redis is unreachable
      return Math.min(times * 100, 2000);
    },
    ...options,
  });
}

export type RedisClient = ReturnType<typeof createRedisClient>;
