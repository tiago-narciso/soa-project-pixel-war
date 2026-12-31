import {Controller, Get} from "@nestjs/common";
import {ApiOperation, ApiResponse, ApiTags} from "@nestjs/swagger";
import {DatabaseService} from "../database/database.service";
import {AuthServiceHealthDto} from "@pixel-war/contracts";

@Controller("auth/health")
@ApiTags("Health of the auth service")
export class HealthController {
    constructor(private readonly dbService: DatabaseService) {}

    @Get()
    @ApiOperation({ summary: 'Auth Service Health Check' })
    @ApiResponse({ status: 200, description: 'Auth Service is healthy' })
    check(): AuthServiceHealthDto {
        return {connected: this.dbService.getStatus().connected}
    }

}