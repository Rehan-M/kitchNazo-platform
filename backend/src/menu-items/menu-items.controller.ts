import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { MenuItemsService } from './menu-items.service';

@Controller('menu-items')
export class MenuItemsController {
  constructor(private readonly menuItemsService: MenuItemsService) {}

  @UseGuards(ClerkAuthGuard)
  @Post()
  create(
    @Body() createMenuItemDto: CreateMenuItemDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.menuItemsService.create(createMenuItemDto, clerkUser);
  }

  @Get()
  findAll(
    @Query('kitchenId') kitchenId?: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.menuItemsService.findAll(
      kitchenId,
      activeOnly === 'true' || activeOnly === '1',
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menuItemsService.findOne(id);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMenuItemDto: UpdateMenuItemDto) {
    return this.menuItemsService.update(id, updateMenuItemDto);
  }

  @UseGuards(ClerkAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menuItemsService.remove(id);
  }
}
