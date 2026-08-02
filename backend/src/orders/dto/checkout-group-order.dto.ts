import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { FulfillmentType } from '../../common/enums/fulfillment-type.enum';

export class CheckoutGroupOrderDto {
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
