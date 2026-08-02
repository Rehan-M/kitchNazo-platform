import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { extname } from 'path';
import { Repository } from 'typeorm';
import { RegistrationStatus } from '../common/enums/registration-status.enum';
import { RegistrationType } from '../common/enums/registration-type.enum';
import { ClerkAdminService } from '../auth/clerk/clerk-admin.service';
import { StorageService } from '../storage/storage.service';
import {
  CreateRegistrationDto,
  KitchenOwnerApplicationDataDto,
} from './dto/create-registration.dto';
import { RegistrationRequest } from './entities/registration-request.entity';
import { geocodeAddress } from './geocoding.util';

type KitchenApplicationData = KitchenOwnerApplicationDataDto & {
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
};

export type KitchenRegistrationFiles = {
  certificate?: Express.Multer.File;
};

@Injectable()
export class RegistrationsService {
  constructor(
    @InjectRepository(RegistrationRequest)
    private readonly registrationRepository: Repository<RegistrationRequest>,
    private readonly clerkAdminService: ClerkAdminService,
    private readonly storageService: StorageService,
  ) {}

  async submit(
    clerkUserId: string,
    dto: CreateRegistrationDto,
    files: KitchenRegistrationFiles = {},
  ): Promise<RegistrationRequest> {
    const email = await this.clerkAdminService.getUserEmail(clerkUserId);

    if (!email) {
      throw new ConflictException('Clerk user email not found');
    }

    const existingPending = await this.registrationRepository.findOne({
      where: {
        clerkUserId,
        status: RegistrationStatus.PENDING,
      },
    });

    if (existingPending) {
      throw new ConflictException('You already have a pending registration');
    }

    const applicationData = await this.prepareApplicationData(
      dto.type,
      dto.applicationData,
      clerkUserId,
      files,
    );

    const registration = this.registrationRepository.create({
      type: dto.type,
      status: RegistrationStatus.PENDING,
      clerkUserId,
      email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone ?? null,
      applicationData,
    });

    const saved = await this.registrationRepository.save(registration);

    await this.clerkAdminService.markRegistrationPending(clerkUserId, dto.type);

    return saved;
  }

  async getMyStatus(clerkUserId: string) {
    const pending = await this.registrationRepository.find({
      where: {
        clerkUserId,
        status: RegistrationStatus.PENDING,
      },
      order: { createdAt: 'DESC' },
      take: 1,
    });

    const registration = pending[0] ?? null;

    if (!registration) {
      await this.clerkAdminService.clearApplicationStatus(clerkUserId);
      return { hasPending: false, registration: null };
    }

    return {
      hasPending: true,
      registration: {
        id: registration.id,
        type: registration.type,
        status: registration.status,
        createdAt: registration.createdAt.toISOString(),
      },
    };
  }

  async cancelPending(clerkUserId: string) {
    const pending = await this.registrationRepository.findOne({
      where: {
        clerkUserId,
        status: RegistrationStatus.PENDING,
      },
    });

    if (pending) {
      await this.registrationRepository.remove(pending);
    }

    await this.clerkAdminService.clearApplicationStatus(clerkUserId);

    return { success: true };
  }

  private async prepareApplicationData(
    type: RegistrationType,
    applicationData: Record<string, unknown>,
    clerkUserId: string,
    files: KitchenRegistrationFiles,
  ): Promise<Record<string, unknown>> {
    if (type !== RegistrationType.KITCHEN_OWNER) {
      return applicationData;
    }

    const { certificate } = files;

    if (!certificate) {
      throw new BadRequestException(
        'Food handling certificate file is required',
      );
    }

    const kitchenDto = plainToInstance(
      KitchenOwnerApplicationDataDto,
      applicationData,
    );
    const validationErrors = await validate(kitchenDto);

    if (validationErrors.length > 0) {
      const messages = validationErrors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );
      throw new BadRequestException(
        messages[0] ?? 'Invalid kitchen application data',
      );
    }

    const data = kitchenDto as KitchenApplicationData;
    const kitchenName = data.kitchenName?.trim();
    const fullAddress = data.fullAddress?.trim();
    const contactEmail = data.contactEmail?.trim().toLowerCase();

    if (!kitchenName) {
      throw new BadRequestException('Kitchen name is required');
    }

    if (!fullAddress) {
      throw new BadRequestException('Full kitchen address is required');
    }

    if (!contactEmail) {
      throw new BadRequestException('Business contact email is required');
    }

    const extension = extname(certificate.originalname || '').toLowerCase() || '.bin';
    const certificateUrl = await this.storageService.uploadFile(
      certificate,
      `certificates/${clerkUserId}/${Date.now()}${extension}`,
    );

    const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();

    if (!apiKey) {
      throw new BadRequestException('Address verification is not configured');
    }

    const geocoded = await geocodeAddress(fullAddress, apiKey);

    if (!geocoded) {
      throw new BadRequestException(
        'Could not verify address, please check for typos.',
      );
    }

    return {
      ...applicationData,
      kitchenName,
      fullAddress,
      contactEmail,
      hasFoodHandlingCertificate: true,
      agreedToTerms: true,
      vendorAgreementSignedAt: new Date().toISOString(),
      foodHandlingCertificateUrl: certificateUrl,
      address: geocoded.formattedAddress,
      city: geocoded.city || fullAddress,
      latitude: geocoded.latitude,
      longitude: geocoded.longitude,
    };
  }
}
