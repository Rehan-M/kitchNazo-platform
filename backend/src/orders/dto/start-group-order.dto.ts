import { IsString, MaxLength, MinLength } from 'class-validator';

export class StartGroupOrderDto {
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  kitchenId: string;
}
