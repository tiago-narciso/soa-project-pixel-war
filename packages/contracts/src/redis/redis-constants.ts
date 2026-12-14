/**
 * Redis Key Namespaces, TTL Configurations and Pub/Sub Channels
 * Standardized across all Todo Microservices, API Gateway and MFE remotes
 */

export interface IRedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
}

export const REDIS_DEFAULT_CONFIG: IRedisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB) || 0,
};

export const REDIS_KEYS = {
  // Cache-Aside Key Patterns (Branch 02)
  TODO_LIST: (userId: string, filter: string = 'all', search: string = ''): string =>
    `todo:cache:list:${userId}:${filter}:${search.trim().toLowerCase()}`,
  TODO_ITEM: (todoId: string): string => `todo:cache:item:${todoId}`,
  TODO_USER_CACHE_PATTERN: (userId: string): string => `todo:cache:list:${userId}:*`,

  // Distributed Session & Revocation Patterns (Branch 03)
  AUTH_SESSION: (sessionIdOrUserId: string): string => `auth:session:${sessionIdOrUserId}`,
  AUTH_TOKEN_BLACKLIST: (tokenHash: string): string => `auth:blacklist:${tokenHash}`,

  // Distributed Rate Limiting Patterns (Branch 06)
  RATE_LIMIT: (key: string): string => `ratelimit:${key}`,
};

export const AUTH_COOKIE_NAME = 'sid';

export const REDIS_CHANNELS = {
  // WebSocket Multi-Node Adapter Broadcast (Branch 05)
  SOCKET_IO_CLUSTER: 'socket.io#clustering',
  // Domain Event Pub/Sub
  TODO_MUTATIONS: 'todo:mutations',
  NOTIFICATIONS_BROADCAST: 'notifications:broadcast',
};

export const REDIS_TTL = {
  TODO_LIST_SECONDS: 60, // 1 minute Cache-Aside TTL
  TODO_ITEM_SECONDS: 300, // 5 minutes single item TTL
  AUTH_SESSION_SECONDS: 86400, // 24 hours JWT match
  AUTH_BLACKLIST_SECONDS: 86400, // Matches max JWT token lifetime
  RATE_LIMIT_WINDOW_SECONDS: 10, // 10s sliding window
  RATE_LIMIT_MAX_REQUESTS: 20, // Max 20 requests per window
};
