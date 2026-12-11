import { Module } from '@nestjs/common';
import {EventsGateway} from "./events.gateway";

@Module({
    imports: [],
    controllers: [EventsGateway],
    providers: [EventsGateway],
})
export class EventsModule {}
