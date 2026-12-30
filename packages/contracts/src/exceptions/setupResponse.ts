import type { Response } from 'express';

export interface SetupResponse {
    setupResponse(response: Response, additionalData: Record<string, any>): void
}

export function hasSetupResponse(err: unknown): err is SetupResponse {
    return (
        typeof err === 'object' &&
        err !== null &&
        'setupResponse' in err &&
        typeof (err as SetupResponse).setupResponse === 'function'
    );
}