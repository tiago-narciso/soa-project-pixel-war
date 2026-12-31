import {ApiProperty} from "@nestjs/swagger";

export class StatsServiceHealthDTO {
    @ApiProperty({ example: 'ok', description: 'Status of the server' })
    status: string
}