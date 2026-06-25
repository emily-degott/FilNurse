import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '../../generated/prisma/client';
import { getJwtSecret } from './jwt-secret';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  agencyId: string | null;
  isImpersonation?: boolean;
  impersonatedBy?: string;
}

export interface RequestUser {
  id: string;
  email: string;
  role: UserRole;
  agencyId: string | null;
  isImpersonation?: boolean;
  impersonatedBy?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(),
    });
  }

  validate(payload: JwtPayload): RequestUser {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      agencyId: payload.agencyId ?? null,
      isImpersonation: payload.isImpersonation,
      impersonatedBy: payload.impersonatedBy,
    };
  }
}
