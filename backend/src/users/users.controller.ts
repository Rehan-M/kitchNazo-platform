import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import {
  ClerkUser,
  type ClerkAuthUser,
} from '../auth/clerk/clerk-user.decorator';
import { CustomersService } from '../customers/customers.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdateCustomerProfileDto } from './dto/update-customer-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly customersService: CustomersService,
  ) {}

  @Post('register')
  register(@Body() registerUserDto: RegisterUserDto) {
    return this.usersService.register(registerUserDto);
  }

  /** Clerk customer: read saved delivery address + map coords. */
  @UseGuards(ClerkAuthGuard)
  @Get('me/profile')
  getMyProfile(@ClerkUser() clerkUser: ClerkAuthUser) {
    return this.customersService.getCustomerProfileFromClerk(clerkUser);
  }

  /** Clerk customer: upsert delivery address (+ optional lat/lng). */
  @UseGuards(ClerkAuthGuard)
  @Patch('me/profile')
  updateMyProfile(
    @Body() dto: UpdateCustomerProfileDto,
    @ClerkUser() clerkUser: ClerkAuthUser,
  ) {
    return this.customersService.upsertCustomerProfileFromClerk(clerkUser, dto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
