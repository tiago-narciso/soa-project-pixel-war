import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {JwtPayload} from "@pixel-war/contracts";
import {tokenFromCookie} from "@pixel-war/contracts";
import type { Request } from 'express';

export const JWT_SECRET = process.env.JWT_SECRET || 'soa-todo-secret-key-2026';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => tokenFromCookie(req.headers.cookie),
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  async validate(payload: JwtPayload) {
    return { id: payload.id, username: payload.username };
  }
}
