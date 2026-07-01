import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import jwt from 'jsonwebtoken';
import type { AuthenticatedRequest, AuthUser } from './request.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.cookies?.accessToken as string | undefined;
    const secret = process.env.JWT_SECRET;

    if (!token || !secret) {
      throw new UnauthorizedException('Unauthorized: Token not found');
    }

    try {
      request.user = jwt.verify(token, secret) as AuthUser;
      return true;
    } catch {
      throw new ForbiddenException('Invalid token');
    }
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (request.user?.role !== 'ADMIN') {
      throw new ForbiddenException('Unauthorized access');
    }

    return true;
  }
}
