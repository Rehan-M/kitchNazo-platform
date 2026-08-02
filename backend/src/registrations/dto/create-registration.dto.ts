import {
  Equals,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RegistrationType } from '../../common/enums/registration-type.enum';

/** Kitchen-owner-specific fields inside `applicationData`. */
export class KitchenOwnerApplicationDataDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  kitchenName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  fullAddress: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  contactEmail: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsBoolean()
  @Equals(true, {
    message:
      'You must confirm that you have completed a government-approved Food Handling Certification course',
  })
  hasFoodHandlingCertificate: boolean;

  @IsBoolean()
  @Equals(true, {
    message:
      'You must agree to the Kitchen Vendor Agreement before submitting your application',
  })
  agreedToTerms: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  foodHandlingCertificateUrl?: string | null;
}

export class CreateRegistrationDto {
  @IsEnum(RegistrationType)
  type: RegistrationType;

  @IsString()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @MaxLength(100)
  lastName: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @IsObject()
  applicationData: Record<string, unknown>;
}
