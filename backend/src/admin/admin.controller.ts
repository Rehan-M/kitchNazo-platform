import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClerkAuthGuard } from '../auth/clerk/clerk-auth.guard';
import { ClerkUser, type ClerkAuthUser } from '../auth/clerk/clerk-user.decorator';
import { RegistrationStatus } from '../common/enums/registration-status.enum';
import { AdminService } from './admin.service';
import {
  ApproveRegistrationDto,
  RejectRegistrationDto,
} from './dto/registration-action.dto';
import { ClearKitchenOwnerDto } from './dto/clear-kitchen-owner.dto';
import { ListEntitiesQueryDto } from './dto/list-entities-query.dto';
import { SuspendEntityDto } from './dto/suspend-entity.dto';
import { AdminGuard } from './guards/admin.guard';

@Controller('admin')
@UseGuards(ClerkAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('registrations')
  listRegistrations(
    @Query('search') search?: string,
    @Query('status') status?: RegistrationStatus,
  ) {
    return this.adminService.listRegistrations(
      search,
      status ?? RegistrationStatus.PENDING,
    );
  }

  @Post('approve-registration')
  approveRegistration(
    @ClerkUser() clerkUser: ClerkAuthUser,
    @Body() dto: ApproveRegistrationDto,
  ) {
    return this.adminService.approveRegistration(dto.registrationId, clerkUser.id);
  }

  @Post('reject-registration')
  rejectRegistration(
    @ClerkUser() clerkUser: ClerkAuthUser,
    @Body() dto: RejectRegistrationDto,
  ) {
    return this.adminService.rejectRegistration(
      dto.registrationId,
      clerkUser.id,
      dto.reason,
    );
  }

  /**
   * After deleting a kitchen in Supabase, clear Clerk publicMetadata so the
   * owner is no longer stuck on the kitchen dashboard.
   */
  @Post('clear-kitchen-owner')
  clearKitchenOwner(@Body() dto: ClearKitchenOwnerDto) {
    return this.adminService.clearKitchenOwnerAccess(dto);
  }

  @Get('entities/users')
  listUsers(@Query() query: ListEntitiesQueryDto) {
    return this.adminService.listUsers(query.search);
  }

  @Get('entities/customers')
  listCustomers(@Query() query: ListEntitiesQueryDto) {
    return this.adminService.listCustomers(query.search);
  }

  @Get('entities/kitchens')
  listKitchens(@Query() query: ListEntitiesQueryDto) {
    return this.adminService.listKitchens(query.search);
  }

  @Get('entities/drivers')
  listDrivers(@Query() query: ListEntitiesQueryDto) {
    return this.adminService.listDrivers(query.search);
  }

  @Patch('entities/users/:id/suspend')
  suspendUser(@Param('id') id: string, @Body() dto: SuspendEntityDto) {
    return this.adminService.setUserSuspended(id, dto.suspended);
  }

  @Patch('entities/kitchens/:id/suspend')
  suspendKitchen(@Param('id') id: string, @Body() dto: SuspendEntityDto) {
    return this.adminService.setKitchenSuspended(id, dto.suspended);
  }

  @Patch('entities/drivers/:id/suspend')
  suspendDriver(@Param('id') id: string, @Body() dto: SuspendEntityDto) {
    return this.adminService.setDriverSuspended(id, dto.suspended);
  }
}
