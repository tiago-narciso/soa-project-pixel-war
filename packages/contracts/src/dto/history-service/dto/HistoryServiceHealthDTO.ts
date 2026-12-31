import {ApiProperty} from "@nestjs/swagger";

export class HistoryServiceHealthDTO {
    @ApiProperty({ example: 'ok', description: 'Status of the server' })
    status: string
}