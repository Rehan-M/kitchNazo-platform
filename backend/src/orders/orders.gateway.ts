import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { verifyToken } from '@clerk/backend';
import { Server, Socket } from 'socket.io';
import { Repository } from 'typeorm';
import { Driver } from '../drivers/entities/driver.entity';

/**
 * Real-time order dispatch to authenticated drivers.
 * Client connects with Clerk JWT in `handshake.auth.token` (or Authorization header).
 */
@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/orders',
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(OrdersGateway.name);

  /** clerkId → active socket ids (supports multi-device / reconnect). */
  private readonly socketsByClerkId = new Map<string, Set<string>>();

  /** socket.id → clerkId */
  private readonly clerkIdBySocketId = new Map<string, string>();

  /** clerkId → delayed offline timer (avoids flicker during React remounts). */
  private readonly offlineTimers = new Map<string, NodeJS.Timeout>();

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = this.extractToken(client);
      if (!token) {
        this.logger.warn(`Socket ${client.id} rejected: missing token`);
        client.disconnect(true);
        return;
      }

      const secretKey = this.configService.get<string>('CLERK_SECRET_KEY');
      if (!secretKey) {
        this.logger.error('CLERK_SECRET_KEY is not configured');
        client.disconnect(true);
        return;
      }

      const payload = await verifyToken(token, { secretKey });
      const clerkId = payload.sub;

      if (!clerkId) {
        client.disconnect(true);
        return;
      }

      if (
        payload.public_metadata &&
        typeof payload.public_metadata === 'object' &&
        (payload.public_metadata as Record<string, unknown>).isSuspended === true
      ) {
        this.logger.warn(`Socket ${client.id} rejected: suspended driver`);
        client.disconnect(true);
        return;
      }

      this.clerkIdBySocketId.set(client.id, clerkId);

      const existing = this.socketsByClerkId.get(clerkId) ?? new Set<string>();
      existing.add(client.id);
      this.socketsByClerkId.set(clerkId, existing);

      // Stable room so emits survive reconnect / socket id churn.
      void client.join(`driver:${clerkId}`);

      client.data.clerkId = clerkId;
      this.logger.log(`Driver connected: clerkId=${clerkId} socket=${client.id}`);

      const pendingOffline = this.offlineTimers.get(clerkId);
      if (pendingOffline) {
        clearTimeout(pendingOffline);
        this.offlineTimers.delete(clerkId);
      }

      await this.markDriverPresence(clerkId, true);
    } catch (err) {
      this.logger.warn(
        `Socket ${client.id} auth failed: ${err instanceof Error ? err.message : 'unknown'}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    const clerkId = this.clerkIdBySocketId.get(client.id);
    this.clerkIdBySocketId.delete(client.id);

    if (!clerkId) return;

    const sockets = this.socketsByClerkId.get(clerkId);
    if (!sockets) return;

    sockets.delete(client.id);
    if (sockets.size === 0) {
      this.socketsByClerkId.delete(clerkId);

      const existingTimer = this.offlineTimers.get(clerkId);
      if (existingTimer) clearTimeout(existingTimer);

      // Debounce offline so brief reconnects (React remount) don't drop availability.
      const timer = setTimeout(() => {
        this.offlineTimers.delete(clerkId);
        if (!this.socketsByClerkId.has(clerkId)) {
          void this.markDriverPresence(clerkId, false);
        }
      }, 5000);
      this.offlineTimers.set(clerkId, timer);
    } else {
      this.socketsByClerkId.set(clerkId, sockets);
    }

    this.logger.log(`Driver disconnected: clerkId=${clerkId} socket=${client.id}`);
  }

  /** Clerk ids currently connected to the orders namespace. */
  getOnlineClerkIds(): string[] {
    return [...this.socketsByClerkId.keys()];
  }

  /**
   * Emit `new_delivery_available` only to the target driver's socket(s).
   * `driverId` may be the Driver UUID or the Clerk user id (`user_…`).
   */
  async dispatchOrderToDriver(
    driverId: string,
    orderDetails: unknown,
  ): Promise<boolean> {
    const clerkId = await this.resolveClerkId(driverId);
    if (!clerkId) {
      this.logger.warn(`dispatchOrderToDriver: no clerkId for driverId=${driverId}`);
      return false;
    }

    const socketIds = this.socketsByClerkId.get(clerkId);
    if (!socketIds || socketIds.size === 0) {
      this.logger.warn(
        `dispatchOrderToDriver: driver offline clerkId=${clerkId} online=[${[...this.socketsByClerkId.keys()].join(', ') || 'none'}]`,
      );
      return false;
    }

    // Room emit (preferred) + per-socket emit for compatibility.
    this.server.to(`driver:${clerkId}`).emit('new_delivery_available', orderDetails);
    for (const socketId of socketIds) {
      this.server.to(socketId).emit('new_delivery_available', orderDetails);
    }

    this.logger.log(
      `Dispatched new_delivery_available → clerkId=${clerkId} sockets=${socketIds.size}`,
    );
    return true;
  }

  private async markDriverPresence(
    clerkId: string,
    online: boolean,
  ): Promise<void> {
    let driver = await this.driverRepository.findOne({ where: { clerkId } });

    // Sign-up sync may have failed (wrong API path). Create a minimal row so dispatch works.
    if (!driver) {
      if (!online) return;

      driver = this.driverRepository.create({
        clerkId,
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
        currentLatitude: 43.2557,
        currentLongitude: -79.8711,
      });

      await this.driverRepository.save(driver);
      this.logger.warn(
        `Auto-created driver row for clerkId=${clerkId} (was missing registration)`,
      );
      return;
    }

    driver.isAvailable = online;

    if (
      online &&
      (driver.currentLatitude == null || driver.currentLongitude == null)
    ) {
      driver.currentLatitude = 43.2557;
      driver.currentLongitude = -79.8711;
    }

    await this.driverRepository.save(driver);
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.length > 0) {
      return authToken;
    }

    const header =
      client.handshake.headers.authorization ??
      client.handshake.headers.Authorization;

    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      return header.slice('Bearer '.length);
    }

    return null;
  }

  private async resolveClerkId(driverId: string): Promise<string | null> {
    if (driverId.startsWith('user_')) {
      return driverId;
    }

    const byClerk = await this.driverRepository.findOne({
      where: { clerkId: driverId },
    });
    if (byClerk?.clerkId) {
      return byClerk.clerkId;
    }

    const byId = await this.driverRepository.findOne({
      where: { id: driverId },
    });
    return byId?.clerkId ?? null;
  }
}
