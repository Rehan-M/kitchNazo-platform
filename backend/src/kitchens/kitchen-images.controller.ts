import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { UpdateKitchenImagesDto } from './dto/update-kitchen-images.dto';
import { KitchenImagesService } from './kitchen-images.service';

@Controller('kitchen')
export class KitchenImagesController {
  constructor(private readonly kitchenImagesService: KitchenImagesService) {}

  @Get('images')
  findAll(@Query('kitchenId') kitchenId?: string) {
    return this.kitchenImagesService.findAll(kitchenId);
  }

  @UseGuards(ClerkAuthGuard)
  @Post('images/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File, @Req() req: Request) {
    return this.kitchenImagesService.saveUploadedFile(file, req);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch('images')
  updateImages(
    @Body() dto: UpdateKitchenImagesDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.kitchenImagesService.updateImages(dto, clerkUser);
  }
}
