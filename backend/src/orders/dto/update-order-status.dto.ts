import { IsIn } from 'class-validator';
import { OrderStatus } from '../../common/enums/order-status.enum';

const KITCHEN_QUEUE_STATUSES = [
  OrderStatus.PENDING,
  OrderStatus.PREPARING,
  OrderStatus.READY,
] as const;

export class UpdateOrderStatusDto {
  @IsIn(KITCHEN_QUEUE_STATUSES)
  status: (typeof KITCHEN_QUEUE_STATUSES)[number];
}
