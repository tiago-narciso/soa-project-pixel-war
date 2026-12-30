import {Injectable, Logger, OnModuleDestroy, OnModuleInit} from "@nestjs/common";
import {Pool} from "pg";
import {readFile} from "node:fs/promises";
import {join} from "node:path";

const getInitQueryFromFile = async () => {
    return await readFile(join(__dirname, '..', "..", 'sql', "init.sql"), { encoding: 'utf8' })
};

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(DatabaseService.name);
    private pool: Pool | null = null;
    private connected = false;

    async onModuleInit() {
        const dbHost = process.env.DB_HOST;
        if (!dbHost) {
            this.logger.log('DB_HOST not specified; running with in-memory persistence');
            return;
        }

        const host = dbHost;
        const port = parseInt(process.env.DB_PORT || '5432');
        const user = process.env.DB_USER || 'auth_user';
        const password = process.env.DB_PASSWORD || 'auth-user-pwd';
        const database = process.env.DB_NAME || 'auth';

        this.logger.log(`Connecting to PostgreSQL at ${host}:${port}/${database}...`);

        this.pool = new Pool({
            host,
            port,
            user,
            password,
            database,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 5000,
        });

        // Retry connection up to 10 times with backoff
        let attempts = 0;
        while (attempts < 10) {
            try {
                const client = await this.pool.connect();
                client.release();
                this.connected = true;
                this.logger.log(`✓ Connected to PostgreSQL (${database}) on ${host}:${port}`);
                break;
            } catch (err: any) {
                attempts++;
                this.logger.warn(`PostgreSQL connection attempt ${attempts}/10 failed: ${err.message}. Retrying in 1s...`);
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
        }

        if (this.connected) {
            await this.initSchema();
        } else {
            this.logger.error('Failed to connect to PostgreSQL after 10 attempts; falling back to in-memory');
        }
    }

    onModuleDestroy(): any {

    }

    async query(text: string, params?: any[]) {
        if (!this.pool) throw new Error('Database pool is not initialized');
        return this.pool.query(text, params);
    }

    private async initSchema() {
        if (!this.pool) return;

        if(await this.dbIsInitialized()) {
            return;
        }

        const createQuery = await getInitQueryFromFile();

        try {
            await this.query(createQuery);
        }catch (err: any) {
            this.logger.error("Failed to call init script on db")
        }
    }

    isDbConnected(): boolean {
        return this.connected && this.pool !== null;
    }

    getStatus() {
        const isConnected = this.isDbConnected();
        return {
            type: isConnected? 'postgresql' : 'in-memory',
            connected: isConnected,
            database: isConnected ? process.env.DB_NAME || 'auth_db' : 'none',
            host: isConnected ? process.env.DB_HOST : 'none',
        };
    }


    private async dbIsInitialized(): Promise<boolean> {
        try {
            await this.query("SELECT 1 FROM users");
            return true
        } catch (err: any) {
            return false
        }
    }
}