import {ApiProperty} from "@nestjs/swagger";

export class AuthServiceHealthDto {
    @ApiProperty({ example: 'true', description: 'Status of the db in the auth service' })
    connected: boolean
}