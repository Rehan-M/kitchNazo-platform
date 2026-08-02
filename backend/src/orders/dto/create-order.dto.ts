import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { FulfillmentType } from '../../common/enums/fulfillment-type.enum';

export class OrderItemDto {
  @IsString()
  @MaxLength(64)
  menuItemId: string;

  @IsString()
  @MaxLength(255)
  name: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  price?: number;
}

export class CreateOrderDto {
  @IsString()
  @MaxLength(64)
  kitchenId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  /** Cart line-item subtotal. Service fee & grand total are computed server-side. */
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  subtotal: number;

  @IsString()
  @MaxLength(500)
  deliveryAddress: string;

  @IsIn([FulfillmentType.DELIVERY, FulfillmentType.PICKUP])
  fulfillmentType: FulfillmentType;

  @IsString()
  @MaxLength(255)
  @IsOptional()
  customerName?: string;
}
