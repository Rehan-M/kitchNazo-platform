import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  forwardRef,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  In,
  IsNull,
  LessThanOrEqual,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { FulfillmentType } from '../common/enums/fulfillment-type.enum';
import { OrderStatus } from '../common/enums/order-status.enum';
import { Driver } from '../drivers/entities/driver.entity';
import { resolveKitchenCoordinates } from '../kitchens/catalog-kitchen-locations';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { PaymentsService } from '../payments/payments.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AddGroupOrderItemDto } from './dto/add-group-order-item.dto';
import { CheckoutGroupOrderDto } from './dto/checkout-group-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Order, OrderLineItem } from './entities/order.entity';
import { OrdersGateway } from './orders.gateway';
import {
  getOrderKitchenId,
  SharedOrder,
  toArchivedOrder,
  toCreateOrderResponse,
  toGroupOrderSession,
  toSharedOrder,
} from './order.mapper';

export interface CreateOrderResult {
  order: ReturnType<typeof toCreateOrderResponse>;
  clientSecret: string;
}

/** Platform take rate — never trust a frontend-supplied service fee. */
const PLATFORM_SERVICE_FEE_RATE = 0.1;
const DELIVERY_FEE = 3.99;

function roundCurrency(amount: number): number {
  return Math.round(amount * 100) / 100;
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectRepository(Kitchen)
    private readonly kitchenRepository: Repository<Kitchen>,
    private readonly paymentsService: PaymentsService,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => OrdersGateway))
    private readonly ordersGateway: OrdersGateway,
  ) {}

  async create(
    createOrderDto: CreateOrderDto,
    clerkUser: ClerkAuthUser,
  ): Promise<CreateOrderResult> {
    const subtotal = roundCurrency(createOrderDto.subtotal);
    const serviceFee = roundCurrency(subtotal * PLATFORM_SERVICE_FEE_RATE);
    const deliveryFee =
      createOrderDto.fulfillmentType === FulfillmentType.DELIVERY
        ? DELIVERY_FEE
        : 0;
    const totalAmount = roundCurrency(subtotal + serviceFee + deliveryFee);

    const paymentIntent = await this.paymentsService.createPaymentIntent(
      Math.round(totalAmount * 100),
      process.env.STRIPE_CURRENCY ?? 'cad',
    );

    if (!paymentIntent.client_secret) {
      throw new Error('Stripe payment intent is missing a client secret');
    }

    const order = this.orderRepository.create({
      clerkCustomerId: clerkUser.id,
      customerId: null,
      customerName: createOrderDto.customerName ?? null,
      externalKitchenId: createOrderDto.kitchenId,
      kitchenId: null,
      items: createOrderDto.items,
      isGroupOrder: false,
      groupOrderCode: null,
      subtotal,
      serviceFee,
      totalAmount,
      deliveryAddress: createOrderDto.deliveryAddress,
      fulfillmentType: createOrderDto.fulfillmentType,
      status: OrderStatus.PENDING_PAYMENT,
      driverId: null,
      stripePaymentIntentId: paymentIntent.id,
    });

    const savedOrder = await this.orderRepository.save(order);

    return {
      order: toCreateOrderResponse(savedOrder),
      clientSecret: paymentIntent.client_secret,
    };
  }

  async findByKitchen(
    kitchenId: string,
    clerkUser: ClerkAuthUser,
  ): Promise<SharedOrder[]> {
    this.assertKitchenAccess(kitchenId, clerkUser);

    const orders = await this.orderRepository.find({
      where: {
        externalKitchenId: kitchenId,
        status: In([
          OrderStatus.PENDING,
          OrderStatus.PREPARING,
          OrderStatus.READY,
        ]),
      },
      order: { createdAt: 'DESC' },
    });

    return orders
      .map((order) => toSharedOrder(order))
      .filter((order): order is SharedOrder => order !== null);
  }

  /**
   * Past completed / canceled orders for the logged-in kitchen owner.
   * Optional startDate / endDate (ISO) filter on createdAt.
   */
  async findKitchenArchive(
    clerkUser: ClerkAuthUser,
    startDate?: string,
    endDate?: string,
  ) {
    const kitchenExternalId =
      await this.resolveKitchenExternalIdForOwner(clerkUser);

    const where: FindOptionsWhere<Order> = {
      externalKitchenId: kitchenExternalId,
      status: In([OrderStatus.DELIVERED, OrderStatus.CANCELED]),
    };

    const start = startDate?.trim()
      ? this.parseArchiveDateBound(startDate.trim(), false)
      : null;
    const end = endDate?.trim()
      ? this.parseArchiveDateBound(endDate.trim(), true)
      : null;

    if (start && end) {
      if (start.getTime() > end.getTime()) {
        throw new BadRequestException('startDate must be before endDate');
      }
      where.createdAt = Between(start, end);
    } else if (start) {
      where.createdAt = MoreThanOrEqual(start);
    } else if (end) {
      where.createdAt = LessThanOrEqual(end);
    }

    const orders = await this.orderRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return orders.map((order) => toArchivedOrder(order));
  }

  /** Host starts a shared cart session for a kitchen. */
  async startGroupOrder(kitchenId: string, clerkUser: ClerkAuthUser) {
    const code = await this.generateUniqueGroupCode();

    const order = this.orderRepository.create({
      clerkCustomerId: clerkUser.id,
      customerId: null,
      customerName: null,
      externalKitchenId: kitchenId,
      kitchenId: null,
      items: [],
      isGroupOrder: true,
      groupOrderCode: code,
      subtotal: 0,
      serviceFee: 0,
      totalAmount: 0,
      deliveryAddress: 'Address set at checkout',
      fulfillmentType: FulfillmentType.DELIVERY,
      status: OrderStatus.GROUP_OPEN,
      driverId: null,
      stripePaymentIntentId: null,
    });

    const saved = await this.orderRepository.save(order);
    return toGroupOrderSession(saved, clerkUser.id);
  }

  async getGroupOrderByCode(code: string, clerkUser: ClerkAuthUser) {
    const order = await this.findOpenGroupOrderByCode(code);
    return toGroupOrderSession(order, clerkUser.id);
  }

  async addItemToGroupOrder(
    code: string,
    dto: AddGroupOrderItemDto,
    clerkUser: ClerkAuthUser,
  ) {
    const order = await this.findOpenGroupOrderByCode(code);

    if (order.status !== OrderStatus.GROUP_OPEN) {
      throw new BadRequestException(
        'This group order is locked for checkout and cannot accept new items',
      );
    }

    const participantName = dto.participantName.trim();
    const price = roundCurrency(dto.price);
    const quantity = dto.quantity;

    const items = [...(order.items ?? [])];
    const existingIndex = items.findIndex(
      (item) =>
        item.menuItemId === dto.menuItemId &&
        (item.participantName?.trim() || '') === participantName,
    );

    if (existingIndex >= 0) {
      const existing = items[existingIndex];
      items[existingIndex] = {
        ...existing,
        quantity: existing.quantity + quantity,
        price,
        participantName,
      };
    } else {
      const line: OrderLineItem = {
        menuItemId: dto.menuItemId,
        name: dto.name,
        quantity,
        price,
        participantName,
      };
      items.push(line);
    }

    order.items = items;
    this.recalculateGroupTotals(order);
    const saved = await this.orderRepository.save(order);
    return toGroupOrderSession(saved, clerkUser.id);
  }

  /**
   * Host-only: lock in address/fulfillment, create Stripe PI, move to PENDING_PAYMENT.
   */
  async checkoutGroupOrder(
    code: string,
    dto: CheckoutGroupOrderDto,
    clerkUser: ClerkAuthUser,
  ) {
    const order = await this.findOpenGroupOrderByCode(code);

    if (order.clerkCustomerId !== clerkUser.id) {
      throw new ForbiddenException('Only the group host can checkout');
    }

    if (!order.items?.length) {
      throw new BadRequestException('Group order has no items yet');
    }

    this.recalculateGroupTotals(order, dto.fulfillmentType);

    const paymentIntent = await this.paymentsService.createPaymentIntent(
      Math.round(Number(order.totalAmount) * 100),
      process.env.STRIPE_CURRENCY ?? 'cad',
    );

    if (!paymentIntent.client_secret) {
      throw new Error('Stripe payment intent is missing a client secret');
    }

    order.deliveryAddress = dto.deliveryAddress;
    order.fulfillmentType = dto.fulfillmentType;
    order.customerName = dto.customerName ?? order.customerName;
    order.status = OrderStatus.PENDING_PAYMENT;
    order.stripePaymentIntentId = paymentIntent.id;

    const saved = await this.orderRepository.save(order);

    return {
      order: toCreateOrderResponse(saved),
      clientSecret: paymentIntent.client_secret,
      groupOrder: toGroupOrderSession(saved, clerkUser.id),
    };
  }

  private recalculateGroupTotals(
    order: Order,
    fulfillmentType: FulfillmentType = order.fulfillmentType,
  ) {
    const subtotal = roundCurrency(
      (order.items ?? []).reduce(
        (sum, item) => sum + Number(item.price ?? 0) * item.quantity,
        0,
      ),
    );
    const serviceFee = roundCurrency(subtotal * PLATFORM_SERVICE_FEE_RATE);
    const deliveryFee =
      fulfillmentType === FulfillmentType.DELIVERY && subtotal > 0
        ? DELIVERY_FEE
        : 0;

    order.subtotal = subtotal;
    order.serviceFee = serviceFee;
    order.totalAmount = roundCurrency(subtotal + serviceFee + deliveryFee);
    order.fulfillmentType = fulfillmentType;
  }

  private async findOpenGroupOrderByCode(rawCode: string): Promise<Order> {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      throw new BadRequestException('Group order code is required');
    }

    const order = await this.orderRepository.findOne({
      where: { groupOrderCode: code, isGroupOrder: true },
    });

    if (!order) {
      throw new NotFoundException('Group order not found');
    }

    if (
      order.status !== OrderStatus.GROUP_OPEN &&
      order.status !== OrderStatus.PENDING_PAYMENT
    ) {
      throw new BadRequestException(
        'This group order is no longer accepting changes',
      );
    }

    return order;
  }

  private async generateUniqueGroupCode(): Promise<string> {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    for (let attempt = 0; attempt < 12; attempt += 1) {
      let code = '';
      for (let i = 0; i < 6; i += 1) {
        code += alphabet[Math.floor(Math.random() * alphabet.length)];
      }

      const existing = await this.orderRepository.findOne({
        where: { groupOrderCode: code },
      });
      if (!existing) {
        return code;
      }
    }

    throw new ServiceUnavailableException(
      'Could not generate a unique group order code',
    );
  }

  async updateStatus(
    orderId: string,
    updateOrderStatusDto: UpdateOrderStatusDto,
    clerkUser: ClerkAuthUser,
  ): Promise<SharedOrder> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    this.assertKitchenAccess(getOrderKitchenId(order), clerkUser);

    order.status = updateOrderStatusDto.status;
    const savedOrder = await this.orderRepository.save(order);

    if (
      savedOrder.status === OrderStatus.READY &&
      savedOrder.fulfillmentType === FulfillmentType.DELIVERY
    ) {
      try {
        await this.assignNearestDriverToOrder(savedOrder.id);
      } catch (err) {
        this.logger.warn(
          `Auto-dispatch after READY failed for ${savedOrder.id}: ${
            err instanceof Error ? err.message : 'unknown'
          }`,
        );
      }
    }

    const sharedOrder = toSharedOrder(savedOrder);

    if (!sharedOrder) {
      throw new BadRequestException(
        'Updated order is not visible in the kitchen queue',
      );
    }

    return sharedOrder;
  }

  /**
   * Kitchen dashboard: mark order READY and push offer to nearest available driver.
   */
  async dispatchOrder(
    orderId: string,
    clerkUser: ClerkAuthUser,
  ): Promise<SharedOrder> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    this.assertKitchenAccess(getOrderKitchenId(order), clerkUser);

    if (order.fulfillmentType !== FulfillmentType.DELIVERY) {
      throw new BadRequestException(
        'Only delivery orders can be dispatched to drivers',
      );
    }

    order.status = OrderStatus.READY;
    await this.orderRepository.save(order);

    await this.assignNearestDriverToOrder(order.id);

    const sharedOrder = toSharedOrder(order);

    if (!sharedOrder) {
      throw new BadRequestException(
        'Dispatched order is not visible in the kitchen queue',
      );
    }

    return sharedOrder;
  }

  /**
   * Find the closest available driver to the kitchen and emit a live offer.
   */
  async assignNearestDriverToOrder(orderId: string): Promise<void> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    const kitchen = await this.ensureKitchenHasCoordinates(
      await this.resolveKitchenForOrder(order),
    );
    const kitchenLat = kitchen.latitude;
    const kitchenLng = kitchen.longitude;

    const onlineClerkIds = this.ordersGateway.getOnlineClerkIds();
    const onlineSet = new Set(onlineClerkIds);

    this.logger.log(
      `Dispatch ${orderId}: socket-online drivers=${onlineClerkIds.length}` +
        (onlineClerkIds.length
          ? ` [${onlineClerkIds.join(', ')}]`
          : ' (none — driver app must show Online on same Nest process)'),
    );

    const availableDrivers = await this.driverRepository.find({
      where: {
        isAvailable: true,
        isActive: true,
        isSuspended: false,
        clerkId: Not(IsNull()),
        currentLatitude: Not(IsNull()),
        currentLongitude: Not(IsNull()),
      },
    });

    // Prefer drivers that are actually on the Socket.IO map. Location sync can
    // leave isAvailable=true after Nest restarts even when the socket is gone.
    let candidates = availableDrivers.filter(
      (d) => d.clerkId != null && onlineSet.has(d.clerkId),
    );

    if (candidates.length === 0 && onlineClerkIds.length > 0) {
      candidates = await this.driverRepository.find({
        where: {
          clerkId: In(onlineClerkIds),
          isActive: true,
          isSuspended: false,
        },
      });

      for (const driver of candidates) {
        if (driver.currentLatitude == null || driver.currentLongitude == null) {
          driver.currentLatitude = kitchenLat;
          driver.currentLongitude = kitchenLng;
          await this.driverRepository.save(driver);
        }
        if (!driver.isAvailable) {
          driver.isAvailable = true;
          await this.driverRepository.save(driver);
        }
      }
    }

    if (candidates.length === 0) {
      this.logger.warn(
        `No socket-online drivers for order ${orderId} (dbAvailable=${availableDrivers.length})`,
      );
      throw new ServiceUnavailableException(
        onlineClerkIds.length === 0
          ? 'No drivers are connected right now. On the driver app map, confirm it says Online, then try again.'
          : 'No available drivers nearby. Open the driver app on the map screen, then try again.',
      );
    }

    const ranked = candidates
      .filter((d) => d.currentLatitude != null && d.currentLongitude != null)
      .map((driver) => ({
        driver,
        distanceKm: this.haversineKm(
          kitchenLat,
          kitchenLng,
          driver.currentLatitude as number,
          driver.currentLongitude as number,
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    if (ranked.length === 0) {
      throw new ServiceUnavailableException(
        'No available drivers with live location. Try again shortly.',
      );
    }

    for (const { driver, distanceKm } of ranked) {
      if (!driver.clerkId) continue;

      const payload = this.buildDriverOfferPayload(order, kitchen, distanceKm);
      const delivered = await this.ordersGateway.dispatchOrderToDriver(
        driver.clerkId,
        payload,
      );

      if (delivered) {
        this.logger.log(
          `Dispatched order ${orderId} → driver ${driver.clerkId} (${distanceKm.toFixed(2)} km)`,
        );
        return;
      }

      this.logger.warn(
        `Driver ${driver.clerkId} listed online but emit failed — trying next`,
      );
    }

    throw new ServiceUnavailableException(
      'Nearest driver is offline. Ask them to reopen the map screen (reload the app), then try again.',
    );
  }

  async confirmPayment(
    orderId: string,
    clerkUser: ClerkAuthUser,
  ): Promise<SharedOrder> {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.clerkCustomerId !== clerkUser.id) {
      throw new ForbiddenException('You can only confirm your own orders');
    }

    if (!order.stripePaymentIntentId) {
      throw new BadRequestException('Order has no payment intent');
    }

    const paymentIntent = await this.paymentsService.retrievePaymentIntent(
      order.stripePaymentIntentId,
    );

    if (paymentIntent.status !== 'succeeded') {
      throw new BadRequestException('Payment has not succeeded yet');
    }

    order.status = OrderStatus.PENDING;
    const savedOrder = await this.orderRepository.save(order);
    const sharedOrder = toSharedOrder(savedOrder);

    if (!sharedOrder) {
      throw new BadRequestException(
        'Confirmed order is not visible in the kitchen queue',
      );
    }

    return sharedOrder;
  }

  async updateOrderStatusByPaymentIntent(
    intentId: string,
    status: string,
  ): Promise<Order | null> {
    const order = await this.orderRepository.findOne({
      where: { stripePaymentIntentId: intentId },
    });

    if (!order) {
      return null;
    }

    order.status = status as OrderStatus;
    return this.orderRepository.save(order);
  }

  private async resolveKitchenForOrder(order: Order): Promise<Kitchen> {
    if (order.externalKitchenId) {
      const byExternal = await this.kitchenRepository.findOne({
        where: { externalKitchenId: order.externalKitchenId },
      });
      if (byExternal) return byExternal;
    }

    if (order.kitchenId) {
      const byId = await this.kitchenRepository.findOne({
        where: { id: order.kitchenId },
      });
      if (byId) return byId;
    }

    throw new NotFoundException(
      `Kitchen not found for order ${order.id} (external=${order.externalKitchenId})`,
    );
  }

  /**
   * Catalog / legacy kitchens often lack lat/lng. Backfill from the known
   * catalog (or Hamilton center) and persist so dispatch can proceed.
   */
  private async ensureKitchenHasCoordinates(
    kitchen: Kitchen,
  ): Promise<Kitchen & { latitude: number; longitude: number }> {
    const resolved = resolveKitchenCoordinates({
      externalKitchenId: kitchen.externalKitchenId,
      latitude: kitchen.latitude,
      longitude: kitchen.longitude,
    });

    if (!resolved.fromFallback) {
      return kitchen as Kitchen & { latitude: number; longitude: number };
    }

    kitchen.latitude = resolved.latitude;
    kitchen.longitude = resolved.longitude;
    kitchen.location = {
      type: 'Point',
      coordinates: [resolved.longitude, resolved.latitude],
    };

    this.logger.warn(
      `Backfilled coordinates for kitchen "${kitchen.name}" (${kitchen.externalKitchenId ?? kitchen.id}) → ${resolved.latitude}, ${resolved.longitude}`,
    );

    const saved = await this.kitchenRepository.save(kitchen);
    return saved as Kitchen & { latitude: number; longitude: number };
  }

  private buildDriverOfferPayload(
    order: Order,
    kitchen: Kitchen,
    distanceKm: number,
  ) {
    const itemsSummary = (order.items ?? [])
      .map((item) => `${item.quantity}× ${item.name}`)
      .join(' · ');

    const total = Number(order.totalAmount) || 0;
    const payoutEstimate = Math.max(
      5,
      Math.round((5 + distanceKm * 0.75 + total * 0.08) * 100) / 100,
    );

    return {
      id: order.id,
      status: 'READY',
      kitchen: {
        id: kitchen.externalKitchenId ?? kitchen.id,
        name: kitchen.name,
        address: [kitchen.address, kitchen.city].filter(Boolean).join(', '),
        latitude: kitchen.latitude ?? 0,
        longitude: kitchen.longitude ?? 0,
      },
      customer: {
        name: order.customerName ?? 'Customer',
        address: order.deliveryAddress,
        latitude: 0,
        longitude: 0,
      },
      itemsSummary: itemsSummary || 'Order items',
      payoutEstimate,
      orderTotal: total,
      createdAt:
        order.createdAt instanceof Date
          ? order.createdAt.toISOString()
          : new Date().toISOString(),
    };
  }

  /** Great-circle distance in kilometers. */
  private haversineKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const earthRadiusKm = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /**
   * Driver confirms pickup at the kitchen → PICKED_UP.
   */
  async markPickedUp(orderId: string, clerkUser: ClerkAuthUser): Promise<Order> {
    const driver = await this.resolveDriverByClerkId(clerkUser.id);
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order with id ${orderId} not found`);
    }

    if (order.driverId !== driver.id) {
      throw new ForbiddenException('This order is not assigned to you');
    }

    if (
      order.status !== OrderStatus.OUT_FOR_DELIVERY &&
      order.status !== OrderStatus.PICKED_UP
    ) {
      throw new BadRequestException(
        `Order cannot be picked up (status=${order.status})`,
      );
    }

    order.status = OrderStatus.PICKED_UP;
    return this.orderRepository.save(order);
  }

  /**
   * Driver confirms drop-off → DELIVERED and driver becomes available again.
   */
  async markDelivered(orderId: string, clerkUser: ClerkAuthUser): Promise<Order> {
    const driver = await this.resolveDriverByClerkId(clerkUser.id);
    const order = await this.orderRepository.findOne({ where: { id: orderId } });

    if (!order) {
      throw new NotFoundException(`Order with id ${orderId} not found`);
    }

    if (order.driverId !== driver.id) {
      throw new ForbiddenException('This order is not assigned to you');
    }

    if (
      order.status !== OrderStatus.PICKED_UP &&
      order.status !== OrderStatus.OUT_FOR_DELIVERY
    ) {
      throw new BadRequestException(
        `Order cannot be delivered (status=${order.status})`,
      );
    }

    order.status = OrderStatus.DELIVERED;
    await this.orderRepository.save(order);

    driver.isAvailable = true;
    await this.driverRepository.save(driver);

    return order;
  }

  private async resolveDriverByClerkId(clerkId: string): Promise<Driver> {
    const driver = await this.driverRepository.findOne({
      where: { clerkId },
    });

    if (!driver) {
      throw new NotFoundException('Driver profile not found for this account');
    }

    return driver;
  }

  /**
   * Resolve the kitchen's external id for the logged-in Clerk user
   * (owner User.clerkUserId → Kitchen, else publicMetadata.kitchenId).
   */
  private async resolveKitchenExternalIdForOwner(
    clerkUser: ClerkAuthUser,
  ): Promise<string> {
    const ownedKitchen = await this.kitchenRepository.findOne({
      where: { owner: { clerkUserId: clerkUser.id } },
      relations: { owner: true },
    });

    if (ownedKitchen?.externalKitchenId) {
      return ownedKitchen.externalKitchenId;
    }

    const metadataKitchenId = clerkUser.publicMetadata?.kitchenId;
    if (
      typeof metadataKitchenId === 'string' &&
      metadataKitchenId.trim().length > 0
    ) {
      this.assertKitchenAccess(metadataKitchenId, clerkUser);
      return metadataKitchenId;
    }

    throw new ForbiddenException('No kitchen associated with this account');
  }

  private parseArchiveDateBound(value: string, endOfDay: boolean): Date {
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const date = new Date(dateOnly ? `${value}T00:00:00.000Z` : value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }

    if (dateOnly && endOfDay) {
      date.setUTCHours(23, 59, 59, 999);
    }

    return date;
  }

  private assertKitchenAccess(
    kitchenId: string,
    clerkUser: ClerkAuthUser,
  ): void {
    const devMode =
      this.configService.get<string>('KITCHEN_DASHBOARD_DEV_MODE') === 'true';

    if (devMode) {
      return;
    }

    const metadataKitchenId = clerkUser.publicMetadata?.kitchenId;

    if (
      typeof metadataKitchenId !== 'string' ||
      metadataKitchenId !== kitchenId
    ) {
      throw new ForbiddenException('You do not have access to this kitchen');
    }
  }
}
