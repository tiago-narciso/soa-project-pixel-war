import {ApiProperty} from "@nestjs/swagger";

export class SnapshotWorkerHealthDTO {
    @ApiProperty({ example: 'ok', description: 'Status of the server' })
    status: string
}