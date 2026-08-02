import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyToken } from '@clerk/backend';
import type { ClerkAuthUser } from './clerk-user.decorator';

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      clerkUser?: ClerkAuthUser;
    }>();

    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Clerk session token');
    }

    const token = authHeader.slice('Bearer '.length);
    const secretKey = this.configService.get<string>('CLERK_SECRET_KEY');

    if (!secretKey) {
      throw new UnauthorizedException('CLERK_SECRET_KEY is not configured');
    }

    try {
      const payload = await verifyToken(token, { secretKey });

      request.clerkUser = {
        id: payload.sub,
        sessionId:
          typeof payload.sid === 'string' ? payload.sid : undefined,
        publicMetadata:
          payload.public_metadata &&
          typeof payload.public_metadata === 'object'
            ? (payload.public_metadata as Record<string, unknown>)
            : undefined,
      };

      if (request.clerkUser.publicMetadata?.isSuspended === true) {
        throw new UnauthorizedException('Account suspended');
      }

      return true;
    } catch {
      throw new UnauthorizedException('Invalid Clerk session token');
    }
  }
}
