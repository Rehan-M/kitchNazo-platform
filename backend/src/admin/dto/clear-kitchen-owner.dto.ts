import { IsOptional, IsString } from 'class-validator';

export class ClearKitchenOwnerDto {
  /** Clerk user id (`user_…`) — preferred when the kitchen row is already gone. */
  @IsOptional()
  @IsString()
  clerkUserId?: string;

  /** External kitchen id from Clerk metadata (e.g. `"4"`). */
  @IsOptional()
  @IsString()
  externalKitchenId?: string;
}
