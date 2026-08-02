import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClerkAuthModule } from '../auth/clerk/clerk-auth.module';
import { Customer } from '../customers/entities/customer.entity';
import { Driver } from '../drivers/entities/driver.entity';
import { EmailModule } from '../email/email.module';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { RegistrationRequest } from '../registrations/entities/registration-request.entity';
import { User } from '../users/entities/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminGuard } from './guards/admin.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RegistrationRequest,
      User,
      Customer,
      Kitchen,
      Driver,
    ]),
    ClerkAuthModule,
    EmailModule,
  ],
  controllers: [AdminController],
  providers: [AdminService, AdminGuard],
})
export class AdminModule {}
