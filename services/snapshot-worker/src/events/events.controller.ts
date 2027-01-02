import {Controller} from "@nestjs/common";
import {Ctx, EventPattern, Payload, RmqContext} from "@nestjs/microservices";
import {RABBIT_EVENTS, RequestSnapshotData} from "@pixel-war/contracts";

@Controller()
export class EventsController {

    @EventPattern(RABBIT_EVENTS.REQUEST_SNAPSHOT)
    handle(@Payload() data: RequestSnapshotData, @Ctx() context: RmqContext) {
        const channel = context.getChannelRef();
        const msg = context.getMessage();
        try {
            if (!Array.isArray(data?.pixels)) throw new Error('pixels manquants');
            console.log(`${data.pixels.length} pixels reçus`);
            channel.ack(msg);
        } catch (err) {
            console.error(`Message refusé : ${err.message}`);
            channel.nack(msg, false, false);
        }
    }
}