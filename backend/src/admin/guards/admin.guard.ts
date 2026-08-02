import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ClerkAuthUser } from '../../auth/clerk/clerk-user.decorator';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ clerkUser?: ClerkAuthUser }>();
    const clerkUser = request.clerkUser;

    if (!clerkUser) {
      throw new ForbiddenException('Authentication required');
    }

    if (this.configService.get<string>('ADMIN_DEV_MODE') === 'true') {
      return true;
    }

    const role = clerkUser.publicMetadata?.role;

    if (role !== 'admin') {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}
