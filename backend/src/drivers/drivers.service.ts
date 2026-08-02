import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { ClerkAdminService } from '../auth/clerk/clerk-admin.service';
import { OrderStatus } from '../common/enums/order-status.enum';
import { UserRole } from '../common/enums/user-role.enum';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/entities/user.entity';
import { CreateDriverDto } from './dto/create-driver.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { UpdateDriverLocationDto } from './dto/update-driver-location.dto';
import { Driver } from './entities/driver.entity';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly clerkAdminService: ClerkAdminService,
  ) {}

  /**
   * Clerk-authenticated mobile registration after email verification.
   */
  async registerFromClerk(
    dto: RegisterDriverDto,
    clerkUser: ClerkAuthUser,
  ): Promise<Driver> {
    const clerkId = clerkUser.id;

    const existingByClerk = await this.driverRepository.findOne({
      where: { clerkId },
    });

    // Map-screen sync hits this every ~15s — always refresh details + availability.
    if (existingByClerk) {
      existingByClerk.fullName = dto.fullName.trim();
      existingByClerk.phoneNumber = dto.phoneNumber.trim();
      existingByClerk.vehicleType = dto.vehicleType;
      existingByClerk.licensePlate = dto.licensePlate.trim().toUpperCase();
      existingByClerk.isAvailable = true;
      existingByClerk.isActive = true;
      existingByClerk.isSuspended = false;
      return this.driverRepository.save(existingByClerk);
    }

    const nameParts = dto.fullName.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] ?? 'Driver';
    const lastName = nameParts.slice(1).join(' ') || 'Partner';

    let user = await this.userRepository.findOne({
      where: { clerkUserId: clerkId },
    });

    if (!user) {
      const email =
        (await this.clerkAdminService.getUserEmail(clerkId)) ??
        `${clerkId}@drivers.kitchenazo.local`;

      user = this.userRepository.create({
        clerkUserId: clerkId,
        email,
        firstName,
        lastName,
        phone: dto.phoneNumber.trim(),
        role: UserRole.DRIVER,
        passwordHash: null,
        isSuspended: false,
      });
    } else {
      user.role = UserRole.DRIVER;
      user.firstName = firstName;
      user.lastName = lastName;
      user.phone = dto.phoneNumber.trim();
    }

    user = await this.userRepository.save(user);

    const existingByUser = await this.driverRepository.findOne({
      where: { userId: user.id },
    });

    if (existingByUser) {
      existingByUser.clerkId = clerkId;
      existingByUser.fullName = dto.fullName.trim();
      existingByUser.phoneNumber = dto.phoneNumber.trim();
      existingByUser.vehicleType = dto.vehicleType;
      existingByUser.licensePlate = dto.licensePlate.trim().toUpperCase();
      // App sync means the driver is online on the map — keep them dispatchable.
      existingByUser.isAvailable = true;
      existingByUser.isActive = true;

      const saved = await this.driverRepository.save(existingByUser);
      await this.clerkAdminService.finalizeDriver(clerkId);
      return saved;
    }

    const driver = this.driverRepository.create({
      clerkId,
      userId: user.id,
      fullName: dto.fullName.trim(),
      phoneNumber: dto.phoneNumber.trim(),
      vehicleType: dto.vehicleType,
      licensePlate: dto.licensePlate.trim().toUpperCase(),
      vehicleMake: dto.vehicleType,
      vehicleModel: dto.vehicleType,
      isAvailable: true,
      isActive: true,
      isSuspended: false,
      currentLatitude: null,
      currentLongitude: null,
    });

    const saved = await this.driverRepository.save(driver);
    await this.clerkAdminService.finalizeDriver(clerkId);
    return saved;
  }

  /**
   * Driver app posts live GPS while online on the map.
   * Upserts a minimal driver row if registration never completed.
   */
  async updateLocationFromClerk(
    dto: UpdateDriverLocationDto,
    clerkUser: ClerkAuthUser,
  ): Promise<Driver> {
    let driver = await this.driverRepository.findOne({
      where: { clerkId: clerkUser.id },
    });

    if (!driver) {
      driver = this.driverRepository.create({
        clerkId: clerkUser.id,
        userId: null,
        fullName: 'Driver',
        phoneNumber: null,
        vehicleType: 'Car',
        licensePlate: 'PENDING',
        vehicleMake: 'Car',
        vehicleModel: 'Car',
        isAvailable: true,
        isActive: true,
        isSuspended: false,
        currentLatitude: dto.latitude,
        currentLongitude: dto.longitude,
      });
    } else {
      driver.currentLatitude = dto.latitude;
      driver.currentLongitude = dto.longitude;
      driver.isAvailable = true;
      driver.isActive = true;
    }

    return this.driverRepository.save(driver);
  }

  async create(
    createDriverDto: CreateDriverDto,
    userId: string,
  ): Promise<Driver> {
    const existingDriver = await this.driverRepository.findOne({
      where: { userId },
    });

    if (existingDriver) {
      throw new ConflictException('Driver profile already exists for this user');
    }

    const driver = this.driverRepository.create({
      userId,
      vehicleMake: createDriverDto.vehicleMake,
      vehicleModel: createDriverDto.vehicleModel,
      licensePlate: createDriverDto.licensePlate,
      isActive: true,
      isAvailable: false,
    });

    return this.driverRepository.save(driver);
  }

  async findAvailableOrders(): Promise<Order[]> {
    return this.orderRepository.find({
      where: {
        status: OrderStatus.READY,
        driverId: IsNull(),
      },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Resolve driver by Clerk id (`user_…`) or internal UUID.
   */
  private async resolveDriver(driverRef: string): Promise<Driver> {
    if (driverRef.startsWith('user_')) {
      const byClerk = await this.driverRepository.findOne({
        where: { clerkId: driverRef },
      });
      if (byClerk) return byClerk;
    }

    const byId = await this.driverRepository.findOne({
      where: { id: driverRef },
    });
    if (byId) return byId;

    throw new NotFoundException(`Driver ${driverRef} not found`);
  }

  async acceptOrder(driverRef: string, orderId: string): Promise<Order> {
    const driver = await this.resolveDriver(driverRef);

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order with id ${orderId} not found`);
    }

    const acceptible =
      (order.status === OrderStatus.READY ||
        order.status === OrderStatus.PREPARING) &&
      (order.driverId === null || order.driverId === driver.id);

    if (!acceptible) {
      throw new BadRequestException(
        `Order cannot be accepted (status=${order.status})`,
      );
    }

    order.driverId = driver.id;
    order.status = OrderStatus.OUT_FOR_DELIVERY;

    driver.isAvailable = false;
    await this.driverRepository.save(driver);

    return this.orderRepository.save(order);
  }

  async pickupOrder(driverRef: string, orderId: string): Promise<Order> {
    const driver = await this.resolveDriver(driverRef);

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order with id ${orderId} not found`);
    }

    if (
      order.driverId !== driver.id ||
      (order.status !== OrderStatus.OUT_FOR_DELIVERY &&
        order.status !== OrderStatus.PICKED_UP)
    ) {
      throw new BadRequestException(
        'Order cannot be marked picked up by this driver',
      );
    }

    order.status = OrderStatus.PICKED_UP;
    return this.orderRepository.save(order);
  }

  async deliverOrder(driverRef: string, orderId: string): Promise<Order> {
    const driver = await this.resolveDriver(driverRef);

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order with id ${orderId} not found`);
    }

    if (
      order.driverId !== driver.id ||
      (order.status !== OrderStatus.OUT_FOR_DELIVERY &&
        order.status !== OrderStatus.PICKED_UP)
    ) {
      throw new BadRequestException(
        'Order cannot be marked as delivered by this driver',
      );
    }

    order.status = OrderStatus.DELIVERED;

    driver.isAvailable = true;
    await this.driverRepository.save(driver);

    return this.orderRepository.save(order);
  }

  findAll() {
    return `This action returns all drivers`;
  }

  findOne(id: number) {
    return `This action returns a #${id} driver`;
  }

  update(id: number, updateDriverDto: UpdateDriverDto) {
    return `This action updates a #${id} driver`;
  }

  remove(id: number) {
    return `This action removes a #${id} driver`;
  }
}
