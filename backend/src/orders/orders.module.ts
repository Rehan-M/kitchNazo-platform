import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClerkAuthModule } from '../auth/clerk/clerk-auth.module';
import { Driver } from '../drivers/entities/driver.entity';
import { Kitchen } from '../kitchens/entities/kitchen.entity';
import { PaymentsModule } from '../payments/payments.module';
import { Order } from './entities/order.entity';
import { OrdersController } from './orders.controller';
import { OrdersGateway } from './orders.gateway';
import { OrdersService } from './orders.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, Driver, Kitchen]),
    ClerkAuthModule,
    forwardRef(() => PaymentsModule),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersGateway],
  exports: [OrdersService, OrdersGateway],
})
export class OrdersModule {}
