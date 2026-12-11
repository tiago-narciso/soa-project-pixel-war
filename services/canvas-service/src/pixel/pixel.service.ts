import {HttpException, HttpStatus, Inject, Injectable} from '@nestjs/common';
import {NODE_ID} from "../node-config/node-config.module";
import {EventsGateway} from "../events/events.gateway";
import {GetPixelsResponseDto, PixelDto, AddPixelResponseDto, PositionDto} from "@pixel-war/contracts";

const COOLDOWN = 10
const DEFAULT_COLOR = "#FFFFFF"
const SIZE = 100

@Injectable()
export class PixelService {
    private pixels: Map<PositionDto, PixelDto> = new Map()
    private lastPlacement: Record<string, number> = {}

    constructor(@Inject(NODE_ID) private readonly nodeId: string, private readonly eventsGateway: EventsGateway) {
    }

    getPixels(): GetPixelsResponseDto {
        return {
            pixels: Array.from(this.pixels.values()),
            defaultColor: DEFAULT_COLOR,
            nodeId: this.nodeId,
            size: SIZE
        };
    }

    addPixel(pixel: PixelDto, userId: string): AddPixelResponseDto {
        const elapsed = (Date.now() - (this.lastPlacement[userId] || 0)) / 1000;
        if (this.lastPlacement[userId] && elapsed < COOLDOWN) {
            const retryAfter = Math.ceil(COOLDOWN - elapsed);
            throw new HttpException(
                {
                    statusCode: HttpStatus.TOO_MANY_REQUESTS,
                    message: 'Too many requests',
                    retryAfter,
                },
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }
        this.lastPlacement[userId] = Date.now()

        this.pixels.set({x: pixel.x, y: pixel.y}, pixel);

        this.eventsGateway.newPixel(userId, pixel)
        return {...pixel, cooldown: COOLDOWN, nodeId: this.nodeId}
    }

    getPixel(position: PositionDto): PixelDto {
        return this.pixels.get(position) || {...position, color: DEFAULT_COLOR}
    }
}
