import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import {NodeConfigModule} from "./node-config/node-config.module";
import {PixelModule} from "./pixel/pixel.module";
import {RedisModule} from "./redis/redis.module";

@Module({
  imports: [NodeConfigModule, PixelModule, RedisModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
