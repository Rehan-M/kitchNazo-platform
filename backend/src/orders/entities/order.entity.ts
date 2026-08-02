import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderStatus } from '../../common/enums/order-status.enum';
import { FulfillmentType } from '../../common/enums/fulfillment-type.enum';
import { Driver } from '../../drivers/entities/driver.entity';

/** Line item embedded in Order.items jsonb (order "item" model). */
export interface OrderLineItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price?: number;
  /** Who ordered this line in a group order (bag / packaging label). */
  participantName?: string | null;
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Legacy internal user FK — nullable for Clerk-based mobile orders. */
  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId: string | null;

  /** Clerk user id (e.g. user_xxx) from the mobile app. */
  @Column({ name: 'clerk_customer_id', type: 'varchar', length: 255, nullable: true })
  clerkCustomerId: string | null;

  @Column({ name: 'customer_name', type: 'varchar', length: 255, nullable: true })
  customerName: string | null;

  /** Legacy kitchen FK — nullable for mock mobile kitchen ids. */
  @Column({ name: 'kitchen_id', type: 'uuid', nullable: true })
  kitchenId: string | null;

  /** Mobile / dashboard kitchen identifier (e.g. "1", "2"). */
  @Column({ name: 'external_kitchen_id', type: 'varchar', length: 64, nullable: true })
  externalKitchenId: string | null;

  @Column({ name: 'driver_id', type: 'uuid', nullable: true })
  driverId: string | null;

  @ManyToOne(() => Driver, (driver) => driver.orders, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver | null;

  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.PENDING_PAYMENT,
  })
  status: OrderStatus;

  @Column({ name: 'is_group_order', type: 'boolean', default: false })
  isGroupOrder: boolean;

  /** Short shareable code (e.g. AB12CD). Unique when set. */
  @Column({
    name: 'group_order_code',
    type: 'varchar',
    length: 16,
    nullable: true,
    unique: true,
  })
  groupOrderCode: string | null;

  /** Sum of line items before fees (trusted after backend validation). */
  @Column({ name: 'subtotal', type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal: number;

  /** Platform service fee (10% of subtotal), retained by Kitchenazo. */
  @Column({
    name: 'service_fee',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  serviceFee: number;

  /** Customer-facing grand total: subtotal + serviceFee + delivery fees. */
  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ name: 'delivery_address', type: 'varchar', length: 500 })
  deliveryAddress: string;

  @Column({
    name: 'fulfillment_type',
    type: 'enum',
    enum: FulfillmentType,
    default: FulfillmentType.DELIVERY,
  })
  fulfillmentType: FulfillmentType;

  @Column({ type: 'jsonb' })
  items: OrderLineItem[];

  @Column({
    name: 'stripe_payment_intent_id',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  stripePaymentIntentId: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
