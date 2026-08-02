import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { memoryStorage } from 'multer';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { RegistrationsService } from './registrations.service';

type RegistrationUploadFields = {
  certificate?: Express.Multer.File[];
};

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  /**
   * Kitchen owner applications send multipart/form-data with a required `certificate`.
   * Branding (logo/banner) is collected later on /kitchen-setup after approval.
   * Driver applications continue to use application/json (no files).
   */
  @Post()
  @UseGuards(ClerkAuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor(
      [{ name: 'certificate', maxCount: 1 }],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
        fileFilter: (_req, file, callback) => {
          const allowed =
            file.mimetype.startsWith('image/') ||
            file.mimetype === 'application/pdf';
          if (!allowed) {
            callback(new Error('Certificate must be an image or PDF'), false);
            return;
          }
          callback(null, true);
        },
      },
    ),
  )
  async submit(
    @ClerkUser() clerkUser: ClerkAuthUser,
    @Body() body: Record<string, unknown>,
    @UploadedFiles() files?: RegistrationUploadFields,
  ) {
    const dto = await this.parseCreateRegistrationDto(body);
    return this.registrationsService.submit(clerkUser.id, dto, {
      certificate: files?.certificate?.[0],
    });
  }

  @Get('mine')
  @UseGuards(ClerkAuthGuard)
  getMyStatus(@ClerkUser() clerkUser: ClerkAuthUser) {
    return this.registrationsService.getMyStatus(clerkUser.id);
  }

  @Delete('mine')
  @UseGuards(ClerkAuthGuard)
  cancelPending(@ClerkUser() clerkUser: ClerkAuthUser) {
    return this.registrationsService.cancelPending(clerkUser.id);
  }

  private async parseCreateRegistrationDto(
    body: Record<string, unknown>,
  ): Promise<CreateRegistrationDto> {
    let applicationData = body.applicationData;

    if (typeof applicationData === 'string') {
      try {
        applicationData = JSON.parse(applicationData) as Record<string, unknown>;
      } catch {
        throw new BadRequestException('applicationData must be valid JSON');
      }
    }

    const dto = plainToInstance(CreateRegistrationDto, {
      ...body,
      applicationData,
    });

    const errors = await validate(dto);

    if (errors.length > 0) {
      const messages = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );
      throw new BadRequestException(messages[0] ?? 'Invalid registration payload');
    }

    return dto;
  }
}
