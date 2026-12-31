import {PixelService} from "../pixel/pixel.service";
import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {Controller, Get, Inject} from "@nestjs/common";
import {NODE_ID} from "../node-config/node-config.module";
import {PixelServiceHealthDto} from "@pixel-war/contracts";

@ApiTags("Health")
@Controller("canvas/health")
export class HealthController {
    constructor(@Inject(NODE_ID) private readonly nodeId: string) {}

    @Get()
    @ApiOperation({ summary: 'Canvas Service Health Check' })
    @ApiResponse({ status: 200, description: 'Canvas Service is healthy' })
    check(): PixelServiceHealthDto {
        return {status: "ok", nodeId: this.nodeId}
    }
}