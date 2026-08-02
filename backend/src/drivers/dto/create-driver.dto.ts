import { IsString, MaxLength } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  @MaxLength(100)
  vehicleMake: string;

  @IsString()
  @MaxLength(100)
  vehicleModel: string;

  @IsString()
  @MaxLength(20)
  licensePlate: string;
}
