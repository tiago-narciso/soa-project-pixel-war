/**
 * Redis Key Namespaces, TTL Configurations and Pub/Sub Channels
 * Standardized across all Todo Microservices, API Gateway and MFE remotes
 */
import {PositionDto} from "../dto/canvas-service/pixel/dto/position.dto";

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
  COOLDOWN: (userId: string): string => `cooldown:${userId}`,
  CANVAS_KEY: "canvas",
  CANVAS_PIXEL_FIELD: (position: PositionDto) => `${position.x},${position.y}`,
  CANVAS_PIXEL_COUNT: "canvas:count"
};

export const REDIS_TTL = {
  CANVAS_PIXEL_COOLDOWN: 10 // seconds
};
