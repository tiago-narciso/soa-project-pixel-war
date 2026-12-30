import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import {Server, Socket} from 'socket.io';
import {Inject, Logger, OnModuleInit} from "@nestjs/common";
import {JwtPayload, PixelDto} from "@pixel-war/contracts";
import {NODE_ID} from "../node-config/node-config.module";
import {JwtService} from "@nestjs/jwt";
import {tokenFromCookie} from "@pixel-war/contracts"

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
        private readonly jwtService: JwtService
    ) {}


    private readonly logger = new Logger(EventsGateway.name);


    onModuleInit() {}

    handleDisconnect(client: Socket) {
        const jwtPayload: JwtPayload = client.data.jwtPayload;
        if (!jwtPayload) {
            this.logger.log(`Client disconnected: ${client.id}`);
        } else {
            this.logger.log(`Client disconnected: ${client.id} (id: ${jwtPayload.id})`);
        }
    }

    handleConnection(client: Socket) {
        const token = tokenFromCookie(client.handshake.headers.cookie)

        if (!token) {
            this.logger.warn(`Tried to connect to ws without token`);
            client.disconnect()
            return
        }

        let payload: JwtPayload;
        try {
            payload = this.jwtService.verify<JwtPayload>(token);
        } catch {
            this.logger.warn(`Invalid token for socket ${client.id}`);
            client.disconnect();
            return;
        }

        client.join(`user_${payload.id}`)
        client.emit("hello", {node_id: this.nodeId})
        client.data.jwtPayload = payload;
        this.logger.log(`User ${payload.username} logged in`)
    }

    newPixel(userId: string, pixel: PixelDto) {
        this.server.except(`user_${userId}`).emit("pixel", pixel)
    }

}
