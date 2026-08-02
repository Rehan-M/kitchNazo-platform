import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { mkdirSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { User } from '../users/entities/user.entity';
import { UpdateKitchenImagesDto } from './dto/update-kitchen-images.dto';
import { Kitchen } from './entities/kitchen.entity';
import { toSharedKitchenImages } from '../common/mappers/kitchen.mapper';
import {
  CATALOG_KITCHEN_LOCATIONS,
  HAMILTON_FALLBACK_LOCATION,
} from './catalog-kitchen-locations';

const CATALOG_KITCHEN_NAMES: Record<string, string> = {
  '1': 'ROZ & NAZ',
  '2': 'Hamilton Burger Co.',
  '3': 'Sakura Sushi Bar',
  '4': 'Golden Dragon',
  '5': 'Spice Route Kitchen',
  '6': 'El Fuego Taqueria',
  '7': 'Lahore Kitchen',
  '8': 'Napoli Express',
};

@Injectable()
export class KitchenImagesService {
  constructor(
    @InjectRepository(Kitchen)
    private readonly kitchenRepository: Repository<Kitchen>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  async findAll(kitchenId?: string) {
    if (kitchenId) {
      const kitchen = await this.findKitchenByExternalOrUuid(kitchenId);
      return kitchen ? [this.toPublicProfile(kitchen)] : [];
    }

    const kitchens = await this.kitchenRepository.find({
      where: { isActive: true },
      order: { externalKitchenId: 'ASC' },
    });

    return kitchens
      .filter((kitchen) => kitchen.externalKitchenId)
      .map((kitchen) => this.toPublicProfile(kitchen));
  }

  async updateImages(dto: UpdateKitchenImagesDto, clerkUser: ClerkAuthUser) {
    this.assertKitchenAccess(dto.kitchenId, clerkUser);

    const kitchen = await this.findOrCreateByExternalId(dto.kitchenId);

    const mainImageUrl = dto.mainImageUrl ?? null;

    if (mainImageUrl && !dto.kitchenImages.includes(mainImageUrl)) {
      throw new BadRequestException('mainImageUrl must be included in kitchenImages');
    }

    kitchen.kitchenImages = dto.kitchenImages;
    kitchen.mainImageUrl = mainImageUrl;

    const saved = await this.kitchenRepository.save(kitchen);
    return this.toPublicProfile(saved);
  }

  private toPublicProfile(kitchen: Kitchen) {
    const shared = toSharedKitchenImages(kitchen);

    return {
      ...shared,
      mainImageUrl: this.resolvePublicUrl(shared.mainImageUrl),
      kitchenImages: shared.kitchenImages.map(
        (url) => this.resolvePublicUrl(url) ?? url,
      ),
    };
  }

  private resolvePublicUrl(url: string | null): string | null {
    if (!url) return null;

    try {
      const parsed = new URL(url);
      const isLocal =
        parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

      if (!isLocal) return url;

      const publicBase = this.configService
        .get<string>('PUBLIC_API_URL')
        ?.replace(/\/$/, '');

      if (!publicBase) return url;

      return `${publicBase}${parsed.pathname}`;
    } catch {
      return url;
    }
  }

  private async findKitchenByExternalOrUuid(kitchenId: string) {
    const byExternal = await this.kitchenRepository.findOne({
      where: { externalKitchenId: kitchenId, isActive: true },
    });

    if (byExternal) return byExternal;

    return this.kitchenRepository.findOne({
      where: { id: kitchenId, isActive: true },
    });
  }

  private async findOrCreateByExternalId(externalKitchenId: string): Promise<Kitchen> {
    const existing = await this.kitchenRepository.findOne({
      where: { externalKitchenId },
    });

    if (existing) return existing;

    const [owner] = await this.userRepository.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });

    if (!owner) {
      throw new BadRequestException(
        'No user account exists to attach this kitchen profile. Create a user first.',
      );
    }

    const catalogLocation =
      CATALOG_KITCHEN_LOCATIONS[externalKitchenId] ?? {
        ...HAMILTON_FALLBACK_LOCATION,
        address: 'Hamilton, ON',
      };

    const kitchen = this.kitchenRepository.create({
      externalKitchenId,
      ownerId: owner.id,
      name:
        CATALOG_KITCHEN_NAMES[externalKitchenId] ??
        `Kitchen ${externalKitchenId}`,
      description: null,
      address: catalogLocation.address,
      city: 'Hamilton',
      latitude: catalogLocation.latitude,
      longitude: catalogLocation.longitude,
      location: {
        type: 'Point',
        coordinates: [catalogLocation.longitude, catalogLocation.latitude],
      },
      kitchenImages: [],
      mainImageUrl: null,
      isActive: false,
      isOpen: false,
      vendorAgreementSignedAt: null,
    });

    return this.kitchenRepository.save(kitchen);
  }

  saveUploadedFile(file: Express.Multer.File, req?: Request): { url: string } {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const uploadDir = join(process.cwd(), 'uploads', 'kitchens');
    mkdirSync(uploadDir, { recursive: true });

    const extension = extname(file.originalname) || '.jpg';
    const filename = `${randomUUID()}${extension}`;
    const filepath = join(uploadDir, filename);

    writeFileSync(filepath, file.buffer);

    const configuredBase = this.configService
      .get<string>('PUBLIC_API_URL')
      ?.replace(/\/$/, '');

    const requestBase =
      req?.get('host') != null ? `${req.protocol}://${req.get('host')}` : null;

    const baseUrl = configuredBase ?? requestBase ?? 'http://localhost:3000';

    return { url: `${baseUrl}/uploads/kitchens/${filename}` };
  }

  private assertKitchenAccess(kitchenId: string, clerkUser: ClerkAuthUser): void {
    const devMode =
      this.configService.get<string>('KITCHEN_DASHBOARD_DEV_MODE') === 'true';

    if (devMode) return;

    const metadataKitchenId = clerkUser.publicMetadata?.kitchenId;

    if (typeof metadataKitchenId !== 'string' || metadataKitchenId !== kitchenId) {
      throw new ForbiddenException('You do not have access to this kitchen');
    }
  }
}
