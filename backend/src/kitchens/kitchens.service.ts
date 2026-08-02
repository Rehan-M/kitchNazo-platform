import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { extname } from 'path';
import { IsNull, Not, Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { StorageService } from '../storage/storage.service';
import { CreateKitchenDto } from './dto/create-kitchen.dto';
import { KitchenSetupDto } from './dto/kitchen-setup.dto';
import { UpdateKitchenDto } from './dto/update-kitchen.dto';
import { Kitchen } from './entities/kitchen.entity';

export type KitchenSetupFiles = {
  logo?: Express.Multer.File;
  banner?: Express.Multer.File;
};

@Injectable()
export class KitchensService {
  constructor(
    @InjectRepository(Kitchen)
    private readonly kitchenRepository: Repository<Kitchen>,
    private readonly configService: ConfigService,
    private readonly storageService: StorageService,
  ) {}

  async create(
    createKitchenDto: CreateKitchenDto,
    ownerId: string,
  ): Promise<Kitchen> {
    const kitchen = this.kitchenRepository.create({
      ownerId,
      name: createKitchenDto.name,
      description: createKitchenDto.description ?? null,
      address: createKitchenDto.address,
      city: createKitchenDto.city,
      latitude: createKitchenDto.latitude ?? null,
      longitude: createKitchenDto.longitude ?? null,
      isActive: false,
      isOpen: false,
      vendorAgreementSignedAt: null,
    });

    return this.kitchenRepository.save(kitchen);
  }

  async findAll(): Promise<Kitchen[]> {
    return this.kitchenRepository.find({
      where: {
        isActive: true,
        vendorAgreementSignedAt: Not(IsNull()),
      },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Kitchen> {
    const kitchen = await this.kitchenRepository.findOne({
      where: {
        id,
        isActive: true,
        vendorAgreementSignedAt: Not(IsNull()),
      },
      relations: { menuItems: true },
    });

    if (!kitchen) {
      throw new NotFoundException(`Kitchen with id ${id} not found`);
    }

    kitchen.menuItems = kitchen.menuItems.filter((item) => item.isAvailable);

    return kitchen;
  }

  async getOpenStatus(externalKitchenId: string, clerkUser: ClerkAuthUser) {
    this.assertKitchenAccess(externalKitchenId, clerkUser);

    const kitchen = await this.findOwnedByExternalId(externalKitchenId);

    return {
      externalKitchenId: kitchen.externalKitchenId,
      name: kitchen.name,
      isOpen: kitchen.isOpen,
      isActive: kitchen.isActive,
      vendorAgreementSignedAt: kitchen.vendorAgreementSignedAt
        ? kitchen.vendorAgreementSignedAt.toISOString()
        : null,
    };
  }

  async updateOpenStatus(
    externalKitchenId: string,
    isOpen: boolean,
    clerkUser: ClerkAuthUser,
  ) {
    this.assertKitchenAccess(externalKitchenId, clerkUser);

    const kitchen = await this.findOwnedByExternalId(externalKitchenId);

    if (isOpen) {
      this.assertVendorAgreementSigned(kitchen);
      this.assertKitchenIsActive(kitchen);
    }

    kitchen.isOpen = isOpen;
    await this.kitchenRepository.save(kitchen);

    return {
      externalKitchenId: kitchen.externalKitchenId,
      name: kitchen.name,
      isOpen: kitchen.isOpen,
    };
  }

  async completeSetup(
    externalKitchenId: string,
    dto: KitchenSetupDto,
    files: KitchenSetupFiles,
    clerkUser: ClerkAuthUser,
  ) {
    this.assertKitchenAccess(externalKitchenId, clerkUser);

    const kitchen = await this.findOwnedByExternalId(externalKitchenId);

    if (dto.cuisineType !== undefined) {
      kitchen.cuisineType = dto.cuisineType.trim() || null;
    }

    if (dto.menuStructure !== undefined) {
      kitchen.menuStructure = dto.menuStructure
        .map((item) => item.trim())
        .filter(Boolean);
    }

    if (dto.activePromotions !== undefined) {
      kitchen.activePromotions = dto.activePromotions
        .map((item) => item.trim())
        .filter(Boolean);
    }

    if (files.logo) {
      kitchen.logoUrl = await this.uploadBrandAsset(
        files.logo,
        `logos/${externalKitchenId}`,
      );
    }

    if (files.banner) {
      kitchen.bannerUrl = await this.uploadBrandAsset(
        files.banner,
        `banners/${externalKitchenId}`,
      );
    }

    const saved = await this.kitchenRepository.save(kitchen);

    return {
      id: saved.id,
      externalKitchenId: saved.externalKitchenId,
      name: saved.name,
      cuisineType: saved.cuisineType,
      logoUrl: saved.logoUrl,
      bannerUrl: saved.bannerUrl,
      menuStructure: saved.menuStructure,
      activePromotions: saved.activePromotions,
    };
  }

  private async uploadBrandAsset(
    file: Express.Multer.File,
    folderPrefix: string,
  ): Promise<string> {
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Brand assets must be image files');
    }

    const extension = extname(file.originalname || '').toLowerCase() || '.png';
    return this.storageService.uploadFile(
      file,
      `${folderPrefix}/${Date.now()}${extension}`,
    );
  }

  private async findOwnedByExternalId(externalKitchenId: string): Promise<Kitchen> {
    const kitchen = await this.kitchenRepository.findOne({
      where: { externalKitchenId },
    });

    if (!kitchen) {
      throw new NotFoundException(`Kitchen ${externalKitchenId} not found`);
    }

    return kitchen;
  }

  private resolveExternalKitchenId(clerkUser: ClerkAuthUser): string {
    const metadataKitchenId = clerkUser.publicMetadata?.kitchenId;
    if (typeof metadataKitchenId === 'string' && metadataKitchenId.trim()) {
      return metadataKitchenId.trim();
    }

    const devMode =
      this.configService.get<string>('KITCHEN_DASHBOARD_DEV_MODE') === 'true';
    if (devMode) {
      return '1';
    }

    throw new ForbiddenException('No kitchen associated with this account');
  }

  private assertVendorAgreementSigned(kitchen: Kitchen): void {
    if (!kitchen.vendorAgreementSignedAt) {
      throw new ForbiddenException(
        'You must sign the Kitchen Vendor Agreement before activating or opening your kitchen.',
      );
    }
  }

  private assertKitchenIsActive(kitchen: Kitchen): void {
    if (!kitchen.isActive) {
      throw new ForbiddenException(
        'Kitchen is not active. Complete approval and storefront setup before opening for orders.',
      );
    }
  }

  private assertKitchenAccess(externalKitchenId: string, clerkUser: ClerkAuthUser): void {
    const devMode =
      this.configService.get<string>('KITCHEN_DASHBOARD_DEV_MODE') === 'true';

    if (devMode) return;

    const metadataKitchenId = clerkUser.publicMetadata?.kitchenId;

    if (typeof metadataKitchenId !== 'string' || metadataKitchenId !== externalKitchenId) {
      throw new ForbiddenException('You do not have access to this kitchen');
    }
  }

  update(id: number, updateKitchenDto: UpdateKitchenDto) {
    return `This action updates a #${id} kitchen`;
  }

  remove(id: number) {
    return `This action removes a #${id} kitchen`;
  }
}
