import {SetupResponse} from "./setupResponse";
import type { Response } from 'express';
import {HttpStatus} from "@nestjs/common";

export class TooManyRequestsException extends Error implements SetupResponse {
    public timeoutInSeconds?: number
    constructor(message: string, timeoutInSeconds?: number) {
        super(message);
        if (timeoutInSeconds) {
            this.timeoutInSeconds = timeoutInSeconds
        }
    }

    setupResponse(response: Response, nodeId: string): void {
        response.set('Retry-After', String(this.timeoutInSeconds));
        response.status(HttpStatus.TOO_MANY_REQUESTS).json({ error: this.message, retryAfter: this.timeoutInSeconds, node: nodeId });
    }
}