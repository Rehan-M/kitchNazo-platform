import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CustomersService } from '../customers/customers.service';
import { UserRole } from '../common/enums/user-role.enum';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

export type SafeUser = Omit<User, 'passwordHash'>;

@Injectable()
export class UsersService {
  private readonly saltRounds = 10;

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly customersService: CustomersService,
  ) {}

  async register(registerUserDto: RegisterUserDto): Promise<SafeUser> {
    const existingUser = await this.userRepository.findOne({
      where: { email: registerUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(
      registerUserDto.password,
      this.saltRounds,
    );

    const user = this.userRepository.create({
      email: registerUserDto.email,
      passwordHash,
      firstName: registerUserDto.firstName,
      lastName: registerUserDto.lastName,
      phone: registerUserDto.phone ?? null,
      role: UserRole.CUSTOMER,
    });

    const savedUser = await this.userRepository.save(user);
    await this.customersService.ensureCustomerForUser(savedUser);
    return this.toSafeUser(savedUser);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  private toSafeUser(user: User): SafeUser {
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }
}
