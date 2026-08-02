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
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { PromotionsService } from './promotions.service';

@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @UseGuards(ClerkAuthGuard)
  @Post()
  create(
    @Body() createPromotionDto: CreatePromotionDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.promotionsService.create(createPromotionDto, clerkUser);
  }

  @Get()
  findAll(
    @Query('kitchenId') kitchenId?: string,
    @Query('activeOnly') activeOnly?: string,
  ) {
    return this.promotionsService.findAll(
      kitchenId,
      activeOnly === 'true' || activeOnly === '1',
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.promotionsService.findOne(id);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePromotionDto: UpdatePromotionDto) {
    return this.promotionsService.update(id, updatePromotionDto);
  }

  @UseGuards(ClerkAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.promotionsService.remove(id);
  }
}
