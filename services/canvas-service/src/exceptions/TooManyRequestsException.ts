import type { Response } from 'express';
import {HttpStatus} from "@nestjs/common";
import {SetupResponse} from "@pixel-war/contracts";

export class TooManyRequestsException extends Error implements SetupResponse {
    public timeoutInSeconds?: number
    constructor(message: string, timeoutInSeconds?: number) {
        super(message);
        if (timeoutInSeconds) {
            this.timeoutInSeconds = timeoutInSeconds
        }
    }

    setupResponse(response: Response, additionalData: Record<string, any>): void {
        response.set('Retry-After', String(this.timeoutInSeconds));

        let payload = { message: this.message, retryAfter: this.timeoutInSeconds, node: additionalData.nodeId }

        if (!additionalData.nodeId) {
            delete payload.node
        }

        response.status(HttpStatus.TOO_MANY_REQUESTS).json(payload);

    }
}