import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateCustomerProfileDto } from '../users/dto/update-customer-profile.dto';
import { User } from '../users/entities/user.entity';
import { Customer } from './entities/customer.entity';

/** Flattened profile returned to mobile / API clients. */
export type CustomerProfileResponse = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  clerkUserId: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  customerId: string;
};

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Ensure a Customer row exists for a base User (e.g. after password register).
   */
  async ensureCustomerForUser(user: User): Promise<Customer> {
    const existing = await this.customerRepository.findOne({
      where: { userId: user.id },
    });

    if (existing) {
      return existing;
    }

    const customer = this.customerRepository.create({
      userId: user.id,
      address: null,
      latitude: null,
      longitude: null,
    });

    return this.customerRepository.save(customer);
  }

  /**
   * Clerk customer: create/update base User + Customer delivery profile.
   */
  async upsertCustomerProfileFromClerk(
    clerkUser: ClerkAuthUser,
    dto: UpdateCustomerProfileDto,
  ): Promise<CustomerProfileResponse> {
    let user = await this.userRepository.findOne({
      where: { clerkUserId: clerkUser.id },
      relations: { customerProfile: true },
    });

    if (!user && dto.email) {
      user = await this.userRepository.findOne({
        where: { email: dto.email.trim().toLowerCase() },
        relations: { customerProfile: true },
      });
      if (user) {
        user.clerkUserId = clerkUser.id;
      }
    }

    const address = dto.address.trim();
    const latitude = dto.latitude ?? null;
    const longitude = dto.longitude ?? null;

    if (!user) {
      const email =
        dto.email?.trim().toLowerCase() ||
        `${clerkUser.id}@customers.kitchenazo.local`;

      user = this.userRepository.create({
        clerkUserId: clerkUser.id,
        email,
        passwordHash: null,
        firstName: dto.firstName?.trim() || 'Customer',
        lastName: dto.lastName?.trim() || 'User',
        phone: dto.phone?.trim() || null,
        role: UserRole.CUSTOMER,
        isSuspended: false,
      });
      user = await this.userRepository.save(user);
    } else {
      if (dto.firstName?.trim()) user.firstName = dto.firstName.trim();
      if (dto.lastName?.trim()) user.lastName = dto.lastName.trim();
      if (dto.phone !== undefined) user.phone = dto.phone?.trim() || null;
      if (dto.email?.trim()) user.email = dto.email.trim().toLowerCase();
      user.role = UserRole.CUSTOMER;
      user = await this.userRepository.save(user);
    }

    let customer =
      user.customerProfile ??
      (await this.customerRepository.findOne({ where: { userId: user.id } }));

    if (!customer) {
      customer = this.customerRepository.create({
        userId: user.id,
        address,
        latitude,
        longitude,
      });
    } else {
      customer.address = address;
      customer.latitude = latitude;
      customer.longitude = longitude;
    }

    customer = await this.customerRepository.save(customer);

    return this.toProfileResponse(user, customer);
  }

  async getCustomerProfileFromClerk(
    clerkUser: ClerkAuthUser,
  ): Promise<CustomerProfileResponse> {
    const user = await this.userRepository.findOne({
      where: { clerkUserId: clerkUser.id },
      relations: { customerProfile: true },
    });

    if (!user) {
      throw new NotFoundException('Customer profile not found');
    }

    const customer =
      user.customerProfile ??
      (await this.customerRepository.findOne({ where: { userId: user.id } }));

    if (!customer) {
      throw new NotFoundException('Customer profile not found');
    }

    return this.toProfileResponse(user, customer);
  }

  private toProfileResponse(
    user: User,
    customer: Customer,
  ): CustomerProfileResponse {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      clerkUserId: user.clerkUserId,
      address: customer.address,
      latitude: customer.latitude,
      longitude: customer.longitude,
      customerId: customer.id,
    };
  }
}
