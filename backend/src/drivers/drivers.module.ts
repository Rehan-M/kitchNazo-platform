import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ClerkAuthModule } from '../auth/clerk/clerk-auth.module';
import { Order } from '../orders/entities/order.entity';
import { User } from '../users/entities/user.entity';
import { Driver } from './entities/driver.entity';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Driver, Order, User]),
    AuthModule,
    ClerkAuthModule,
  ],
  controllers: [DriversController],
  providers: [DriversService],
})
export class DriversModule {}
