import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { AddGroupOrderItemDto } from './dto/add-group-order-item.dto';
import { CheckoutGroupOrderDto } from './dto/checkout-group-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { KitchenArchiveQueryDto } from './dto/kitchen-archive-query.dto';
import { StartGroupOrderDto } from './dto/start-group-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(ClerkAuthGuard)
  @Post()
  create(
    @Body() createOrderDto: CreateOrderDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.create(createOrderDto, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Post('group/start')
  startGroupOrder(
    @Body() dto: StartGroupOrderDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.startGroupOrder(dto.kitchenId, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Get('group/:code')
  getGroupOrder(
    @Param('code') code: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.getGroupOrderByCode(code, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Post('group/:code/items')
  addGroupOrderItem(
    @Param('code') code: string,
    @Body() dto: AddGroupOrderItemDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.addItemToGroupOrder(code, dto, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Post('group/:code/checkout')
  checkoutGroupOrder(
    @Param('code') code: string,
    @Body() dto: CheckoutGroupOrderDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.checkoutGroupOrder(code, dto, clerkUser);
  }

  /**
   * Kitchen owner archives — declared before generic GET so path is not shadowed.
   */
  @UseGuards(ClerkAuthGuard)
  @Get('kitchen/archive')
  findKitchenArchive(
    @Query() query: KitchenArchiveQueryDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.findKitchenArchive(
      clerkUser,
      query.startDate,
      query.endDate,
    );
  }

  @UseGuards(ClerkAuthGuard)
  @Get()
  findByKitchen(
    @Query('kitchenId') kitchenId: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.findByKitchen(kitchenId, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.updateStatus(id, updateOrderStatusDto, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Post(':id/dispatch')
  dispatch(
    @Param('id') id: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.dispatchOrder(id, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Post(':id/confirm-payment')
  confirmPayment(
    @Param('id') id: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.confirmPayment(id, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch(':id/pickup')
  pickup(
    @Param('id') id: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.markPickedUp(id, clerkUser);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch(':id/deliver')
  deliver(
    @Param('id') id: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.ordersService.markDelivered(id, clerkUser);
  }
}
