import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { toSharedPromotion } from '../common/mappers/catalog.mapper';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { Promotion } from './entities/promotion.entity';

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private readonly promotionRepository: Repository<Promotion>,
  ) {}

  async create(createPromotionDto: CreatePromotionDto, _clerkUser: ClerkAuthUser) {
    const promotion = this.promotionRepository.create({
      externalKitchenId: createPromotionDto.kitchenId,
      kitchenId: null,
      title: createPromotionDto.title,
      description: createPromotionDto.description,
      bannerUrl: createPromotionDto.bannerUrl ?? null,
      isActive: createPromotionDto.isActive ?? true,
    });

    const saved = await this.promotionRepository.save(promotion);
    return toSharedPromotion(saved);
  }

  async findAll(kitchenId?: string, activeOnly = false) {
    const where = kitchenId
      ? activeOnly
        ? { externalKitchenId: kitchenId, isActive: true }
        : { externalKitchenId: kitchenId }
      : activeOnly
        ? { isActive: true }
        : {};

    const promotions = await this.promotionRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return promotions.map(toSharedPromotion);
  }

  async findOne(id: string) {
    const promotion = await this.promotionRepository.findOne({ where: { id } });

    if (!promotion) {
      throw new NotFoundException(`Promotion ${id} not found`);
    }

    return toSharedPromotion(promotion);
  }

  async update(id: string, updatePromotionDto: UpdatePromotionDto) {
    const promotion = await this.promotionRepository.findOne({ where: { id } });

    if (!promotion) {
      throw new NotFoundException(`Promotion ${id} not found`);
    }

    if (updatePromotionDto.title !== undefined) promotion.title = updatePromotionDto.title;
    if (updatePromotionDto.description !== undefined) {
      promotion.description = updatePromotionDto.description;
    }
    if (updatePromotionDto.bannerUrl !== undefined) {
      promotion.bannerUrl = updatePromotionDto.bannerUrl ?? null;
    }
    if (updatePromotionDto.isActive !== undefined) {
      promotion.isActive = updatePromotionDto.isActive;
    }

    const saved = await this.promotionRepository.save(promotion);
    return toSharedPromotion(saved);
  }

  async remove(id: string) {
    const promotion = await this.promotionRepository.findOne({ where: { id } });

    if (!promotion) {
      throw new NotFoundException(`Promotion ${id} not found`);
    }

    await this.promotionRepository.remove(promotion);
    return { deleted: true, id };
  }
}
