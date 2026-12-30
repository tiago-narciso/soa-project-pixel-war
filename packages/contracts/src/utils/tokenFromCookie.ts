import { parse } from 'cookie';

export const tokenFromCookie = (header?: string) => parse(header ?? '').access_token ?? null;
