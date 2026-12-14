import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createRedisClient, RedisClient } from '@pixel-war/contracts';
import { Logger } from '@nestjs/common';
import Redis from "ioredis";

export class RedisIoAdapter extends IoAdapter {
    private readonly logger = new Logger(RedisIoAdapter.name);
    private adapterConstructor: ReturnType<typeof createAdapter> | null = null;
    private pubClient: RedisClient;
    private subClient: RedisClient;

    constructor(app?: any) {
        const server = app && typeof app.getHttpServer === 'function' ? app.getHttpServer() : app;
        super(server);
    }

    async connectToRedis(): Promise<void> {
        try {
            this.pubClient = createRedisClient();
            this.pubClient.on('error', (err) => this.logger.warn(`Redis Pub client error: ${err.message}`));
            this.subClient = this.pubClient.duplicate();
            this.subClient.on('error', (err) => this.logger.warn(`Redis Sub client error: ${err.message}`));

            await Promise.all([this.pubClient.connect(), this.subClient.connect()]);

            this.adapterConstructor = createAdapter(this.pubClient, this.subClient);
            this.logger.log('✓ Socket.IO Redis Pub/Sub adapter initialized successfully');
        } catch (err: any) {
            this.logger.warn(`Failed to connect Redis adapter: ${err.message}. Operating in standalone in-memory mode.`);
        }
    }

    createIOServer(port: number, options?: ServerOptions): any {
        const server = super.createIOServer(port, options);
        if (this.adapterConstructor) {
            server.adapter(this.adapterConstructor);
        }
        return server;
    }

    async close(): Promise<void> {
        if (this.pubClient) {
            try {
                await this.pubClient.quit();
            } catch {
                this.pubClient.disconnect();
            }
        }
        if (this.subClient) {
            try {
                await this.subClient.quit();
            } catch {
                this.subClient.disconnect();
            }
        }
    }
}
