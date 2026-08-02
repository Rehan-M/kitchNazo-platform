import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ClerkAuthModule } from '../auth/clerk/clerk-auth.module';
import { StorageModule } from '../storage/storage.module';
import { User } from '../users/entities/user.entity';
import { Kitchen } from './entities/kitchen.entity';
import { KitchenImagesController } from './kitchen-images.controller';
import { KitchenImagesService } from './kitchen-images.service';
import { KitchensController } from './kitchens.controller';
import { KitchensService } from './kitchens.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Kitchen, User]),
    AuthModule,
    ClerkAuthModule,
    StorageModule,
  ],
  controllers: [KitchensController, KitchenImagesController],
  providers: [KitchensService, KitchenImagesService],
  exports: [KitchensService, KitchenImagesService],
})
export class KitchensModule {}
