import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ApproveRegistrationDto {
  @IsString()
  registrationId: string;
}

export class RejectRegistrationDto {
  @IsString()
  registrationId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
