import { IsDateString, IsOptional } from 'class-validator';

export class KitchenArchiveQueryDto {
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
