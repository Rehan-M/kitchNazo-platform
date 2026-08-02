import { IsNumber } from 'class-validator';

export class UpdateDriverLocationDto {
  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;
}
