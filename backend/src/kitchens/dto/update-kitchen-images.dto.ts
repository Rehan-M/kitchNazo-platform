import { IsArray, IsOptional, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';

const IMAGE_URL_PATTERN = /^https?:\/\/.+/i;

export class UpdateKitchenImagesDto {
  @IsString()
  @MaxLength(64)
  kitchenId: string;

  @IsArray()
  @IsString({ each: true })
  kitchenImages: string[];

  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @Matches(IMAGE_URL_PATTERN, { message: 'mainImageUrl must be a valid http or https URL' })
  @MaxLength(2048)
  mainImageUrl?: string | null;
}
