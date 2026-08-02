import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import {
  ClerkUser,
  type ClerkAuthUser,
} from '../auth/clerk/clerk-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateDriverDto } from './dto/create-driver.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { UpdateDriverLocationDto } from './dto/update-driver-location.dto';
import { DriversService } from './drivers.service';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  /**
   * Mobile driver app — after Clerk sign-up + email verification.
   * Authorization: Bearer <Clerk JWT>
   */
  @UseGuards(ClerkAuthGuard)
  @Post('register')
  register(
    @Body() dto: RegisterDriverDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.registerFromClerk(dto, clerkUser);
  }

  /** Live GPS from the driver app — keeps the driver discoverable for dispatch. */
  @UseGuards(ClerkAuthGuard)
  @Patch('location')
  updateMyLocation(
    @Body() dto: UpdateDriverLocationDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.updateLocationFromClerk(dto, clerkUser);
  }

  /** @deprecated Prefer PATCH /drivers/location */
  @UseGuards(ClerkAuthGuard)
  @Patch('me/location')
  updateMyLocationLegacy(
    @Body() dto: UpdateDriverLocationDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.updateLocationFromClerk(dto, clerkUser);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body() createDriverDto: CreateDriverDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.driversService.create(createDriverDto, req.user.id);
  }

  @Get('available-orders')
  findAvailableOrders() {
    return this.driversService.findAvailableOrders();
  }

  /** Clerk-authenticated accept (preferred). */
  @UseGuards(ClerkAuthGuard)
  @Patch('me/orders/:orderId/accept')
  acceptMyOrder(
    @Param('orderId') orderId: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.acceptOrder(clerkUser.id, orderId);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch('me/orders/:orderId/pickup')
  pickupMyOrder(
    @Param('orderId') orderId: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.pickupOrder(clerkUser.id, orderId);
  }

  @UseGuards(ClerkAuthGuard)
  @Patch('me/orders/:orderId/deliver')
  deliverMyOrder(
    @Param('orderId') orderId: string,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.driversService.deliverOrder(clerkUser.id, orderId);
  }

  /** Legacy path — still resolves Clerk id or UUID. */
  @Patch(':driverId/accept/:orderId')
  acceptOrder(
    @Param('driverId') driverId: string,
    @Param('orderId') orderId: string,
  ) {
    return this.driversService.acceptOrder(driverId, orderId);
  }

  @Patch(':driverId/pickup/:orderId')
  pickupOrder(
    @Param('driverId') driverId: string,
    @Param('orderId') orderId: string,
  ) {
    return this.driversService.pickupOrder(driverId, orderId);
  }

  @Patch(':driverId/deliver/:orderId')
  deliverOrder(
    @Param('driverId') driverId: string,
    @Param('orderId') orderId: string,
  ) {
    return this.driversService.deliverOrder(driverId, orderId);
  }

  @Get()
  findAll() {
    return this.driversService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.driversService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDriverDto: UpdateDriverDto) {
    return this.driversService.update(+id, updateDriverDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.driversService.remove(+id);
  }
}
