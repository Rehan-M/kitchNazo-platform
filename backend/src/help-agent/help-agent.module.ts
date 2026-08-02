import { Module } from '@nestjs/common';
import { ClerkAuthModule } from '../auth/clerk/clerk-auth.module';
import { HelpAgentController } from './help-agent.controller';
import { HelpAgentService } from './help-agent.service';

@Module({
  imports: [ClerkAuthModule],
  controllers: [HelpAgentController],
  providers: [HelpAgentService],
})
export class HelpAgentModule {}
