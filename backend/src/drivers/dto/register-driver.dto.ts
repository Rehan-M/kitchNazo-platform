import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { VehicleType } from '../enums/vehicle-type.enum';

export class RegisterDriverDto {
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  fullName: string;

  @IsString()
  @MinLength(7)
  @MaxLength(30)
  phoneNumber: string;

  @IsEnum(VehicleType)
  vehicleType: VehicleType;

  @IsString()
  @MinLength(2)
  @MaxLength(20)
  licensePlate: string;
}
