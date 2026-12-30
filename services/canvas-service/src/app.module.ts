import { Module } from '@nestjs/common';
import {NodeConfigModule} from "./node-config/node-config.module";
import {PixelModule} from "./pixel/pixel.module";
import {RedisModule} from "./redis/redis.module";
import {HealthModule} from "./health/health.module";
import {AuthModule} from "./auth/auth.module";

@Module({
  imports: [NodeConfigModule, PixelModule, RedisModule, HealthModule, AuthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
