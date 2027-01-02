import {Module} from '@nestjs/common';
import {PixelController} from './pixel.controller';
import {PixelService} from "./pixel.service";
import {EventsGateway} from "../events/events.gateway";
import {RedisModule} from "../redis/redis.module";
import {AuthModule} from "../auth/auth.module";
import {ClientsModule, Transport} from "@nestjs/microservices";
import {SNAPSHOT_QUEUE_OPTIONS} from "@pixel-war/contracts";

@Module({
    imports: [
        ClientsModule.register([{
            name: 'SNAPSHOT_CLIENT',
            transport: Transport.RMQ,
            options: {
                urls: [process.env.RABBITMQ_URL],
                queue: 'snapshot.jobs',
                queueOptions: SNAPSHOT_QUEUE_OPTIONS,
                persistent: true
            }
        }]),
        RedisModule,
        AuthModule
    ],
    controllers: [PixelController],
    providers: [PixelService, EventsGateway],
})
export class PixelModule {
}
