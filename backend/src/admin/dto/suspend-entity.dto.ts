import { IsBoolean } from 'class-validator';

export class SuspendEntityDto {
  @IsBoolean()
  suspended: boolean;
}
