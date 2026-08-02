import { IsBoolean } from 'class-validator';

export class UpdateKitchenOpenStatusDto {
  @IsBoolean()
  isOpen: boolean;
}
