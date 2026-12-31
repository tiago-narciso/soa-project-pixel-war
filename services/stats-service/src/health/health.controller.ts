import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {Controller, Get} from "@nestjs/common";
import {StatsServiceHealthDTO} from "@pixel-war/contracts";

@ApiTags("Health")
@Controller("stats/health")
export class HealthController {
    constructor() {}

    @Get()
    @ApiOperation({ summary: 'Stats Service Health Check' })
    @ApiResponse({ status: 200, description: 'Stats Service is healthy' })
    check(): StatsServiceHealthDTO {
        return {status: "ok"}
    }
}