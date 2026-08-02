import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClerkAuthModule } from './auth/clerk/clerk-auth.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { KitchensModule } from './kitchens/kitchens.module';
import { DriversModule } from './drivers/drivers.module';
import { MenuItemsModule } from './menu-items/menu-items.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { AdminModule } from './admin/admin.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { PromotionsModule } from './promotions/promotions.module';
import { HelpAgentModule } from './help-agent/help-agent.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClerkAuthModule,
    DatabaseModule,
    UsersModule,
    AuthModule,
    KitchensModule,
    DriversModule,
    MenuItemsModule,
    PromotionsModule,
    OrdersModule,
    PaymentsModule,
    AdminModule,
    RegistrationsModule,
    HelpAgentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
