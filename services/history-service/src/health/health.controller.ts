import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {Controller, Get} from "@nestjs/common";
import {HistoryServiceHealthDTO} from "@pixel-war/contracts";

@ApiTags("Health")
@Controller("history/health")
export class HealthController {
    constructor() {}

    @Get()
    @ApiOperation({ summary: 'History Service Health Check' })
    @ApiResponse({ status: 200, description: 'History Service is healthy' })
    check(): HistoryServiceHealthDTO {
        return {status: "ok"}
    }
}