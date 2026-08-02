import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { toSharedMenuItem } from '../common/mappers/catalog.mapper';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { MenuItem } from './entities/menu-item.entity';

@Injectable()
export class MenuItemsService {
  constructor(
    @InjectRepository(MenuItem)
    private readonly menuItemRepository: Repository<MenuItem>,
    private readonly configService: ConfigService,
  ) {}

  async create(createMenuItemDto: CreateMenuItemDto, _clerkUser: ClerkAuthUser) {
    const menuItem = this.menuItemRepository.create({
      externalKitchenId: createMenuItemDto.kitchenId,
      kitchenId: null,
      name: createMenuItemDto.name,
      description: createMenuItemDto.description ?? null,
      category: createMenuItemDto.category,
      imageUrl: createMenuItemDto.imageUrl ?? null,
      price: createMenuItemDto.price,
      isAvailable: createMenuItemDto.isActive ?? true,
    });

    const saved = await this.menuItemRepository.save(menuItem);
    return toSharedMenuItem(saved);
  }

  async findAll(kitchenId?: string, activeOnly = false) {
    const where = kitchenId
      ? activeOnly
        ? { externalKitchenId: kitchenId, isAvailable: true }
        : { externalKitchenId: kitchenId }
      : activeOnly
        ? { isAvailable: true }
        : {};

    const items = await this.menuItemRepository.find({
      where,
      order: { category: 'ASC', name: 'ASC' },
    });

    return items.map(toSharedMenuItem);
  }

  async findOne(id: string) {
    const item = await this.menuItemRepository.findOne({ where: { id } });

    if (!item) {
      throw new NotFoundException(`Menu item ${id} not found`);
    }

    return toSharedMenuItem(item);
  }

  async update(id: string, updateMenuItemDto: UpdateMenuItemDto) {
    const item = await this.menuItemRepository.findOne({ where: { id } });

    if (!item) {
      throw new NotFoundException(`Menu item ${id} not found`);
    }

    if (updateMenuItemDto.name !== undefined) item.name = updateMenuItemDto.name;
    if (updateMenuItemDto.description !== undefined) {
      item.description = updateMenuItemDto.description ?? null;
    }
    if (updateMenuItemDto.category !== undefined) item.category = updateMenuItemDto.category;
    if (updateMenuItemDto.imageUrl !== undefined) {
      item.imageUrl = updateMenuItemDto.imageUrl ?? null;
    }
    if (updateMenuItemDto.price !== undefined) item.price = updateMenuItemDto.price;
    if (updateMenuItemDto.isActive !== undefined) {
      item.isAvailable = updateMenuItemDto.isActive;
    }

    const saved = await this.menuItemRepository.save(item);
    return toSharedMenuItem(saved);
  }

  async remove(id: string) {
    const item = await this.menuItemRepository.findOne({ where: { id } });

    if (!item) {
      throw new NotFoundException(`Menu item ${id} not found`);
    }

    await this.menuItemRepository.remove(item);
    return { deleted: true, id };
  }
}
