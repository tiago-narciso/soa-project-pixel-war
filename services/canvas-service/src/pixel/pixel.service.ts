import {HttpException, HttpStatus, Inject, Injectable} from '@nestjs/common';
import {NODE_ID} from "../node-config/node-config.module";
import {EventsGateway} from "../events/events.gateway";
import {GetPixelsResponseDto, PixelDto, AddPixelResponseDto, PositionDto} from "@pixel-war/contracts";
import Redis from "ioredis";
import {REDIS} from "../redis/redis.module";
import {TooManyRequestsException} from "../exceptions/TooManyRequestsException";
import {InvalidPixelException} from "../exceptions/InvalidPixelException";

const COOLDOWN = 10
const DEFAULT_COLOR = "#FFFFFF"
const SIZE = 100

@Injectable()
export class PixelService {
    constructor(
        @Inject(NODE_ID) private readonly nodeId: string,
        @Inject(REDIS) private readonly redis: Redis,
        private readonly eventsGateway: EventsGateway
    ) {}

    async getPixels(): Promise<GetPixelsResponseDto> {
        const redisPixels = await this.redis.hgetall("canvas")

        const entries = Object.entries(redisPixels)
        const pixels: PixelDto[] = []

        for (const pixelEntry of entries) {
            const [x, y] = pixelEntry[0].split(",").map(Number)
            const color = pixelEntry[1]
            pixels.push({x, y, color})
        }

        return {
            pixels: pixels,
            defaultColor: DEFAULT_COLOR,
            nodeId: this.nodeId,
            size: SIZE
        };
    }

    async addPixel(pixel: PixelDto, userId: string): Promise<AddPixelResponseDto> {
        if (!this.validatePixel(pixel)) {
            throw new InvalidPixelException("The provided pixel is not valid")
        }

        const key = `cooldown:${userId}`
        const allowed = await this.redis.set(key, '1', 'EX', COOLDOWN, 'NX');
        if (allowed === null) {
            const retryAfter = Math.max(await this.redis.ttl(key), 1);
            throw new TooManyRequestsException("Please wait before adding another pixel", retryAfter);
        }

        await this.redis.hset('canvas', `${pixel.x},${pixel.y}`, pixel.color)
        this.eventsGateway.newPixel(userId, pixel)
        return {...pixel, cooldown: COOLDOWN, nodeId: this.nodeId}
    }

    async getPixel(position: PositionDto): Promise<PixelDto> {
        const color = await this.redis.hget("canvas", `${position.x},${position.y}`)

        if (color) {
            return {...position, color}
        }
        return {...position, color: DEFAULT_COLOR}
    }

    private validatePixel(pixel: PixelDto): boolean {
        if (pixel.x < 0 || pixel.x >= SIZE) {
            return false;
        }
        if (pixel.y < 0 || pixel.y >= SIZE) {
            return false
        }
        return /^#([0-9a-f]{3}){1,2}$/i.test(pixel.color)
    }
}
