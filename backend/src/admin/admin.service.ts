import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { ClerkAdminService } from '../auth/clerk/clerk-admin.service';
import { RegistrationStatus } from '../common/enums/registration-status.enum';
import { RegistrationType } from '../common/enums/registration-type.enum';
import { UserRole } from '../common/enums/user-role.enum';
import { Customer } from '../customers/entities/customer.entity';
import { Driver } from '../drivers/entities/driver.entity';
import { EmailService } from '../email/email.service';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { RegistrationRequest } from '../registrations/entities/registration-request.entity';
import { User } from '../users/entities/user.entity';

type KitchenApplicationData = {
  kitchenName?: string;
  fullAddress?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  contactEmail?: string;
  hasFoodHandlingCertificate?: boolean;
  foodHandlingCertificateUrl?: string | null;
  agreedToTerms?: boolean;
  vendorAgreementSignedAt?: string | null;
};

type DriverApplicationData = {
  vehicleMake?: string;
  vehicleModel?: string;
  licensePlate?: string;
};

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(RegistrationRequest)
    private readonly registrationRepository: Repository<RegistrationRequest>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Kitchen)
    private readonly kitchenRepository: Repository<Kitchen>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    private readonly clerkAdminService: ClerkAdminService,
    private readonly emailService: EmailService,
  ) {}

  async getOverview() {
    const [
      pendingRegistrations,
      activeKitchens,
      activeDrivers,
      totalUsers,
      suspendedUsers,
    ] = await Promise.all([
      this.registrationRepository.count({
        where: { status: RegistrationStatus.PENDING },
      }),
      this.kitchenRepository.count({
        where: { isActive: true, isSuspended: false },
      }),
      this.driverRepository.count({
        where: { isActive: true, isSuspended: false },
      }),
      this.userRepository.count(),
      this.userRepository.count({ where: { isSuspended: true } }),
    ]);

    return {
      pendingRegistrations,
      activeKitchens,
      activeDrivers,
      totalUsers,
      suspendedUsers,
    };
  }

  async listRegistrations(search?: string, status: RegistrationStatus = RegistrationStatus.PENDING) {
    const qb = this.registrationRepository
      .createQueryBuilder('registration')
      .where('registration.status = :status', { status })
      .orderBy('registration.createdAt', 'DESC');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.andWhere(
        '(registration.email ILIKE :term OR registration.first_name ILIKE :term OR registration.last_name ILIKE :term)',
        { term },
      );
    }

    const items = await qb.getMany();

    return items.map((item) => {
      const data = item.applicationData ?? {};
      const foodHandlingCertificateUrl =
        typeof data.foodHandlingCertificateUrl === 'string'
          ? data.foodHandlingCertificateUrl
          : null;
      const agreedToTerms = data.agreedToTerms === true;
      const vendorAgreementSignedAt =
        typeof data.vendorAgreementSignedAt === 'string' &&
        data.vendorAgreementSignedAt.trim()
          ? data.vendorAgreementSignedAt
          : agreedToTerms
            ? item.createdAt.toISOString()
            : null;

      return {
        id: item.id,
        type: item.type,
        status: item.status,
        email: item.email,
        firstName: item.firstName,
        lastName: item.lastName,
        phone: item.phone,
        applicationData: data,
        foodHandlingCertificateUrl,
        agreedToTerms,
        vendorAgreementSignedAt,
        createdAt: item.createdAt.toISOString(),
      };
    });
  }

  async approveRegistration(registrationId: string, adminClerkId: string) {
    const registration = await this.registrationRepository.findOne({
      where: { id: registrationId },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.status !== RegistrationStatus.PENDING) {
      throw new BadRequestException('Registration is not pending');
    }

    if (registration.type === RegistrationType.KITCHEN_OWNER) {
      await this.approveKitchenOwner(registration);
    } else {
      await this.approveDriver(registration);
    }

    registration.status = RegistrationStatus.APPROVED;
    registration.reviewedAt = new Date();
    registration.reviewedByClerkId = adminClerkId;
    registration.rejectionReason = null;

    await this.registrationRepository.save(registration);

    return { success: true, registrationId };
  }

  async rejectRegistration(
    registrationId: string,
    adminClerkId: string,
    reason?: string,
  ) {
    const registration = await this.registrationRepository.findOne({
      where: { id: registrationId },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.status !== RegistrationStatus.PENDING) {
      throw new BadRequestException('Registration is not pending');
    }

    registration.status = RegistrationStatus.REJECTED;
    registration.reviewedAt = new Date();
    registration.reviewedByClerkId = adminClerkId;
    registration.rejectionReason = reason?.trim() || null;

    await this.registrationRepository.save(registration);
    await this.clerkAdminService.markRegistrationRejected(
      registration.clerkUserId,
      reason,
    );

    return { success: true, registrationId };
  }

  async listUsers(search?: string) {
    const where = search?.trim()
      ? [
          { email: ILike(`%${search.trim()}%`) },
          { firstName: ILike(`%${search.trim()}%`) },
          { lastName: ILike(`%${search.trim()}%`) },
          { clerkUserId: ILike(`%${search.trim()}%`) },
        ]
      : undefined;

    const users = await this.userRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return users.map((user) => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      clerkUserId: user.clerkUserId,
      isSuspended: user.isSuspended,
      createdAt: user.createdAt.toISOString(),
    }));
  }

  /** End-customers only — Customer entity joined to base User. */
  async listCustomers(search?: string) {
    const qb = this.customerRepository
      .createQueryBuilder('customer')
      .leftJoinAndSelect('customer.user', 'user')
      .orderBy('customer.createdAt', 'DESC');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.where(
        '(user.email ILIKE :term OR user.first_name ILIKE :term OR user.last_name ILIKE :term OR customer.address ILIKE :term)',
        { term },
      );
    }

    const customers = await qb.getMany();

    return customers.map((customer) => ({
      id: customer.id,
      userId: customer.userId,
      email: customer.user?.email ?? null,
      firstName: customer.user?.firstName ?? null,
      lastName: customer.user?.lastName ?? null,
      phone: customer.user?.phone ?? null,
      address: customer.address,
      latitude: customer.latitude,
      longitude: customer.longitude,
      clerkUserId: customer.user?.clerkUserId ?? null,
      isSuspended: customer.user?.isSuspended ?? false,
      createdAt: customer.createdAt.toISOString(),
    }));
  }

  async listKitchens(search?: string) {
    const qb = this.kitchenRepository
      .createQueryBuilder('kitchen')
      .leftJoinAndSelect('kitchen.owner', 'owner')
      .orderBy('kitchen.createdAt', 'DESC');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.where(
        '(kitchen.name ILIKE :term OR kitchen.city ILIKE :term OR kitchen.address ILIKE :term OR owner.email ILIKE :term)',
        { term },
      );
    }

    const kitchens = await qb.getMany();

    return kitchens.map((kitchen) => ({
      id: kitchen.id,
      externalKitchenId: kitchen.externalKitchenId,
      name: kitchen.name,
      city: kitchen.city,
      address: kitchen.address,
      ownerEmail: kitchen.owner?.email ?? null,
      isActive: kitchen.isActive,
      isSuspended: kitchen.isSuspended,
      isOpen: kitchen.isOpen,
      createdAt: kitchen.createdAt.toISOString(),
    }));
  }

  async listDrivers(search?: string) {
    const qb = this.driverRepository
      .createQueryBuilder('driver')
      .leftJoinAndSelect('driver.user', 'user')
      .orderBy('driver.createdAt', 'DESC');

    if (search?.trim()) {
      const term = `%${search.trim()}%`;
      qb.where(
        '(user.email ILIKE :term OR user.first_name ILIKE :term OR user.last_name ILIKE :term OR driver.license_plate ILIKE :term)',
        { term },
      );
    }

    const drivers = await qb.getMany();

    return drivers.map((driver) => ({
      id: driver.id,
      userId: driver.userId,
      email: driver.user?.email ?? null,
      firstName: driver.user?.firstName ?? null,
      lastName: driver.user?.lastName ?? null,
      vehicleMake: driver.vehicleMake,
      vehicleModel: driver.vehicleModel,
      licensePlate: driver.licensePlate,
      clerkUserId: driver.user?.clerkUserId ?? null,
      isActive: driver.isActive,
      isSuspended: driver.isSuspended,
      createdAt: driver.createdAt.toISOString(),
    }));
  }

  async setUserSuspended(userId: string, suspended: boolean) {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isSuspended = suspended;
    await this.userRepository.save(user);

    if (user.clerkUserId) {
      await this.clerkAdminService.setSuspended(user.clerkUserId, suspended);
    }

    return { id: user.id, isSuspended: user.isSuspended };
  }

  async setKitchenSuspended(kitchenId: string, suspended: boolean) {
    const kitchen = await this.kitchenRepository.findOne({
      where: { id: kitchenId },
      relations: { owner: true },
    });

    if (!kitchen) {
      throw new NotFoundException('Kitchen not found');
    }

    kitchen.isSuspended = suspended;
    kitchen.isActive = !suspended;
    await this.kitchenRepository.save(kitchen);

    if (kitchen.owner) {
      kitchen.owner.isSuspended = suspended;
      await this.userRepository.save(kitchen.owner);

      if (kitchen.owner.clerkUserId) {
        await this.clerkAdminService.setSuspended(kitchen.owner.clerkUserId, suspended);
      }
    }

    return { id: kitchen.id, isSuspended: kitchen.isSuspended };
  }

  async setDriverSuspended(driverId: string, suspended: boolean) {
    const driver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: { user: true },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    driver.isSuspended = suspended;
    driver.isActive = !suspended;
    await this.driverRepository.save(driver);

    if (driver.user) {
      driver.user.isSuspended = suspended;
      await this.userRepository.save(driver.user);

      if (driver.user.clerkUserId) {
        await this.clerkAdminService.setSuspended(driver.user.clerkUserId, suspended);
      }
    }

    return { id: driver.id, isSuspended: driver.isSuspended };
  }

  /**
   * Clear Clerk kitchen_owner metadata after a kitchen was removed from the DB
   * (or to let the owner re-apply). Does not require the kitchen row to still exist.
   */
  async clearKitchenOwnerAccess(dto: {
    clerkUserId?: string;
    externalKitchenId?: string;
  }) {
    let clerkUserId = dto.clerkUserId?.trim() || null;

    if (!clerkUserId && dto.externalKitchenId?.trim()) {
      const externalId = dto.externalKitchenId.trim();
      const kitchen = await this.kitchenRepository.findOne({
        where: [{ externalKitchenId: externalId }, { id: externalId }],
        relations: { owner: true },
      });

      if (kitchen?.owner?.clerkUserId) {
        clerkUserId = kitchen.owner.clerkUserId;
      } else {
        throw new NotFoundException(
          `No kitchen/owner found for externalKitchenId="${externalId}" (row may already be deleted). ` +
            'Pass clerkUserId instead (Clerk Dashboard → Users → copy User ID).',
        );
      }
    }

    if (!clerkUserId) {
      throw new BadRequestException(
        'Provide clerkUserId or externalKitchenId',
      );
    }

    await this.clerkAdminService.clearKitchenOwnerAccess(clerkUserId);

    const user = await this.userRepository.findOne({
      where: { clerkUserId },
    });

    if (user && user.role === UserRole.KITCHEN_OWNER) {
      user.role = UserRole.CUSTOMER;
      await this.userRepository.save(user);
    }

    return { success: true, clerkUserId };
  }

  private async approveKitchenOwner(registration: RegistrationRequest) {
    const data = registration.applicationData as KitchenApplicationData;

    if (!data.kitchenName || !data.address) {
      throw new BadRequestException(
        'Kitchen application is missing required fields (kitchenName, address)',
      );
    }

    const latitude =
      typeof data.latitude === 'number' && Number.isFinite(data.latitude)
        ? data.latitude
        : null;
    const longitude =
      typeof data.longitude === 'number' && Number.isFinite(data.longitude)
        ? data.longitude
        : null;

    let user = await this.userRepository.findOne({
      where: { clerkUserId: registration.clerkUserId },
    });

    if (!user) {
      user = this.userRepository.create({
        clerkUserId: registration.clerkUserId,
        email: registration.email,
        firstName: registration.firstName,
        lastName: registration.lastName,
        phone: registration.phone,
        role: UserRole.KITCHEN_OWNER,
        passwordHash: null,
        isSuspended: false,
      });
    } else {
      user.role = UserRole.KITCHEN_OWNER;
      user.firstName = registration.firstName;
      user.lastName = registration.lastName;
      user.phone = registration.phone;
    }

    user = await this.userRepository.save(user);

    const externalKitchenId = await this.allocateExternalKitchenId();

    const agreedToTerms = data.agreedToTerms === true;
    if (!agreedToTerms) {
      throw new BadRequestException(
        'Kitchen application is missing required Kitchen Vendor Agreement acceptance',
      );
    }

    const agreementSignedAt =
      typeof data.vendorAgreementSignedAt === 'string' &&
      data.vendorAgreementSignedAt.trim()
        ? new Date(data.vendorAgreementSignedAt)
        : new Date();

    const kitchen = this.kitchenRepository.create({
      ownerId: user.id,
      name: data.kitchenName,
      description: data.description ?? null,
      contactEmail:
        typeof data.contactEmail === 'string' && data.contactEmail.trim()
          ? data.contactEmail.trim().toLowerCase()
          : null,
      address: data.address,
      city: data.city ?? '',
      latitude,
      longitude,
      location:
        latitude !== null && longitude !== null
          ? {
              type: 'Point',
              coordinates: [longitude, latitude],
            }
          : null,
      externalKitchenId,
      isActive: true,
      isOpen: false,
      isSuspended: false,
      vendorAgreementSignedAt: Number.isNaN(agreementSignedAt.getTime())
        ? new Date()
        : agreementSignedAt,
      hasFoodHandlingCertificate: data.hasFoodHandlingCertificate === true,
      foodHandlingCertificateUrl:
        typeof data.foodHandlingCertificateUrl === 'string'
          ? data.foodHandlingCertificateUrl
          : null,
      logoUrl: null,
      bannerUrl: null,
    });

    await this.kitchenRepository.save(kitchen);

    await this.clerkAdminService.finalizeKitchenOwner(registration.clerkUserId, {
      kitchenId: externalKitchenId,
      kitchenName: kitchen.name,
    });

    const frontendBase = (
      process.env.EXPO_PUBLIC_FRONTEND_URL ||
      process.env.FRONTEND_URL ||
      'http://localhost:3001'
    ).replace(/\/$/, '');
    const setupLink = `${frontendBase}/kitchen-setup`;

    const approvalEmail =
      kitchen.contactEmail?.trim() || registration.email;
    await this.emailService.sendApprovalEmail(approvalEmail, setupLink);
  }

  private async approveDriver(registration: RegistrationRequest) {
    const data = registration.applicationData as DriverApplicationData;

    if (!data.vehicleMake || !data.vehicleModel || !data.licensePlate) {
      throw new BadRequestException(
        'Driver application is missing required vehicle fields',
      );
    }

    let user = await this.userRepository.findOne({
      where: { clerkUserId: registration.clerkUserId },
    });

    if (!user) {
      user = this.userRepository.create({
        clerkUserId: registration.clerkUserId,
        email: registration.email,
        firstName: registration.firstName,
        lastName: registration.lastName,
        phone: registration.phone,
        role: UserRole.DRIVER,
        passwordHash: null,
        isSuspended: false,
      });
    } else {
      user.role = UserRole.DRIVER;
      user.firstName = registration.firstName;
      user.lastName = registration.lastName;
      user.phone = registration.phone;
    }

    user = await this.userRepository.save(user);

    const existingDriver = await this.driverRepository.findOne({
      where: { userId: user.id },
    });

    if (!existingDriver) {
      const driver = this.driverRepository.create({
        userId: user.id,
        vehicleMake: data.vehicleMake,
        vehicleModel: data.vehicleModel,
        licensePlate: data.licensePlate,
        isActive: true,
        isSuspended: false,
      });

      await this.driverRepository.save(driver);
    }

    await this.clerkAdminService.finalizeDriver(registration.clerkUserId);
  }

  private async allocateExternalKitchenId(): Promise<string> {
    const kitchens = await this.kitchenRepository.find();

    const numericIds = kitchens
      .map((kitchen) => kitchen.externalKitchenId)
      .filter((id): id is string => Boolean(id))
      .map((id) => Number.parseInt(id, 10))
      .filter((id) => Number.isFinite(id));

    const nextId = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
    return String(nextId);
  }
}
