import { Global, Module } from '@nestjs/common';
import { ClerkAdminService } from './clerk-admin.service';
import { ClerkAuthGuard } from './clerk-auth.guard';

@Global()
@Module({
  providers: [ClerkAuthGuard, ClerkAdminService],
  exports: [ClerkAuthGuard, ClerkAdminService],
})
export class ClerkAuthModule {}