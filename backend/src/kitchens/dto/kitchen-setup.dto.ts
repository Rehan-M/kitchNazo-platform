import { Transform } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

function parseJsonArray(value: unknown): string[] | undefined {
  if (value == null || value === '') return undefined;
  if (Array.isArray(value)) {
    return value.map(String);
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map(String);
      }
    } catch {
      // Treat as a single newline-separated blob
      return value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    }
  }
  return undefined;
}

export class KitchenSetupDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  cuisineType?: string;

  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  menuStructure?: string[];

  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  activePromotions?: string[];
}
