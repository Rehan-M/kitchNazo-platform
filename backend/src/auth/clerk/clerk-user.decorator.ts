import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type ClerkAuthUser = {
  id: string;
  sessionId?: string;
  publicMetadata?: Record<string, unknown>;
};

export const ClerkUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): ClerkAuthUser => {
    const request = ctx.switchToHttp().getRequest<{ clerkUser: ClerkAuthUser }>();
    return request.clerkUser;
  },
);
