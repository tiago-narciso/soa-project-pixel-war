import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import {Server, Socket} from 'socket.io';
import {Inject, Logger, OnModuleInit} from "@nestjs/common";
import {PixelDto} from "@pixel-war/contracts";
import {NODE_ID} from "../node-config/node-config.module";

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
    @WebSocketServer()
    server: Server;

    constructor(
        @Inject(NODE_ID) private readonly nodeId: string,
    ) {}


    private readonly logger = new Logger(EventsGateway.name);

    onModuleInit() {

    }

    handleDisconnect(client: Socket) {
        const userId = client.data.uId;
        if (!userId) {
            this.logger.log(`Client disconnected: ${client.id}`);
        } else {
            this.logger.log(`Client disconnected: ${client.id} (uid: ${userId})`);
        }
    }

    handleConnection(client: Socket) {
        const userId = client.handshake.auth?.userId
        if (!userId) {
            this.logger.warn(`[Todo Events] gRPC Auth rejected token for socket: ${client.id}`);
            client.disconnect()
            return
        }
        client.join(`user_${userId}`)
        client.emit("hello", {node_id: this.nodeId})
        client.data.uId = userId;
        this.logger.log(`User ${userId} logged in`)
    }

    newPixel(userId: string, pixel: PixelDto) {
        this.server.except(`user_${userId}`).emit("pixel", pixel)
    }

}
