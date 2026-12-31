import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {Controller, Get, Inject} from "@nestjs/common";
import {SnapshotWorkerHealthDTO} from "@pixel-war/contracts";

@ApiTags("Health")
@Controller("snapshot/health")
export class HealthController {
    constructor() {}

    @Get()
    @ApiOperation({ summary: 'Snapshot worker Service Health Check' })
    @ApiResponse({ status: 200, description: 'Snapshot worker Service is healthy' })
    check(): SnapshotWorkerHealthDTO {
        return {status: "ok"}
    }
}