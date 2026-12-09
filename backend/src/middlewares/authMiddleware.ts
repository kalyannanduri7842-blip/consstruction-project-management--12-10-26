import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRole } from '../constants/enums';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';

export interface AuthContext {
  id: string;
  email: string;
  role: UserRole;
  companyId?: string;
  clientId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthContext;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing Bearer authentication token'));
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as {
      sub: string;
      email: string;
      role: UserRole;
      companyId?: string;
      clientId?: string;
    };
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      companyId: decoded.companyId,
      clientId: decoded.clientId,
    };
    return next();
  } catch {
    return next(new UnauthorizedError('Invalid or expired access token'));
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new UnauthorizedError('Not authenticated'));
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return next(new ForbiddenError(`Role ${req.user.role} lacks permission for this action`));
    }
    return next();
  };
}

export function tenantScope(user: AuthContext, explicitCompanyId?: string): Record<string, unknown> {
  if (user.role === UserRole.SUPER_ADMIN) {
    return explicitCompanyId ? { companyId: explicitCompanyId } : {};
  }
  if (!user.companyId) throw new ForbiddenError('Tenant company scope is missing');
  return { companyId: user.companyId };
}
