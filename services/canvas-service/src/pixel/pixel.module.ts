import {Module} from '@nestjs/common';
import {PixelController} from './pixel.controller';
import {PixelService} from "./pixel.service";
import {EventsGateway} from "../events/events.gateway";
import {RedisModule} from "../redis/redis.module";
import {AuthModule} from "../auth/auth.module";

@Module({
    imports: [RedisModule, AuthModule],
    controllers: [PixelController],
    providers: [PixelService, EventsGateway],
})
export class PixelModule {}
