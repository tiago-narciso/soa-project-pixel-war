import {Global, Module} from '@nestjs/common';
import {createRedisClient} from "@pixel-war/contracts";

export const REDIS = 'REDIS';

@Global()
@Module({
    providers: [
        {
            provide: REDIS,
            useFactory: () => createRedisClient()
        },
    ],
    exports: [REDIS],
})
export class RedisModule {}