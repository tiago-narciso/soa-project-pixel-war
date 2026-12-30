import type { Response } from 'express';
import {HttpStatus} from "@nestjs/common";
import {SetupResponse} from "@pixel-war/contracts";

export class InvalidPixelException extends Error implements SetupResponse {
    constructor(message: string) {
        super(message);
    }

    setupResponse(response: Response, additionalData: Record<string, any>): void {

        let payload = { message: this.message, node: additionalData.nodeId }

        if (!additionalData.nodeId) {
            delete payload.node
        }

        response.status(HttpStatus.BAD_REQUEST).json(payload);

    }
}