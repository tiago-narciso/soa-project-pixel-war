import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import {NodeConfigModule} from "./node-config/node-config.module";
import {PixelModule} from "./pixel/pixel.module";
import {RedisModule} from "./redis/redis.module";

@Module({
  imports: [NodeConfigModule, PixelModule, RedisModule,
    ServeStaticModule.forRoot({
      rootPath: "src/public",
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
