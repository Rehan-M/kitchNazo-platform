import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { HelpChatDto } from './dto/help-chat.dto';
import { HelpAgentService } from './help-agent.service';

@Controller('help')
export class HelpAgentController {
  constructor(private readonly helpAgentService: HelpAgentService) {}

  @UseGuards(ClerkAuthGuard)
  @Post('chat')
  chat(@Body() dto: HelpChatDto, @ClerkUser() clerkUser: ClerkAuthUser) {
    return this.helpAgentService.chat(dto, clerkUser);
  }
}
