import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Request } from 'express';
import { memoryStorage } from 'multer';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateKitchenDto } from './dto/create-kitchen.dto';
import { KitchenSetupDto } from './dto/kitchen-setup.dto';
import { UpdateKitchenDto } from './dto/update-kitchen.dto';
import { UpdateKitchenOpenStatusDto } from './dto/update-kitchen-open-status.dto';
import { KitchensService } from './kitchens.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

type SetupUploadFields = {
  logo?: Express.Multer.File[];
  banner?: Express.Multer.File[];
};

@Controller('kitchens')
export class KitchensController {
  constructor(private readonly kitchensService: KitchensService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() createKitchenDto: CreateKitchenDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.kitchensService.create(createKitchenDto, req.user.id);
  }

  @Get()
  findAll() {
    return this.kitchensService.findAll();
  }

  @UseGuards(ClerkAuthGuard)
  @Get('owner/status')
  getOpenStatus(
    @Query('kitchenId') kitchenId: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.kitchensService.getOpenStatus(kitchenId, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch('owner/open-status')
  updateOpenStatus(
    @Query('kitchenId') kitchenId: string,
    @Body() dto: UpdateKitchenOpenStatusDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.kitchensService.updateOpenStatus(kitchenId, dto.isOpen, clerkUser);
  }

  /**
   * Post-approval storefront setup: branding, cuisine, menu draft, promotions.
   * `:id` is the external kitchen id stored in Clerk publicMetadata.kitchenId.
   */
  @UseGuards(ClerkAuthGuard)
  @Patch(':id/setup')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'logo', maxCount: 1 },
        { name: 'banner', maxCount: 1 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (_req, file, callback) => {
          const allowed = new Set(['image/png', 'image/jpeg', 'image/webp']);
          if (!allowed.has(file.mimetype)) {
            callback(new Error('Logo and banner must be PNG, JPEG, or WebP'), false);
            return;
          }
          callback(null, true);
        },
      },
    ),
  )
  async completeSetup(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @UploadedFiles() files: SetupUploadFields | undefined,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    const dto = plainToInstance(KitchenSetupDto, body);
    const errors = await validate(dto);
    if (errors.length > 0) {
      const messages = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );
      throw new BadRequestException(messages[0] ?? 'Invalid kitchen setup payload');
    }

    return this.kitchensService.completeSetup(
      id,
      dto,
      {
        logo: files?.logo?.[0],
        banner: files?.banner?.[0],
      },
      clerkUser,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kitchensService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateKitchenDto: UpdateKitchenDto) {
    return this.kitchensService.update(+id, updateKitchenDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.kitchensService.remove(+id);
  }
}
