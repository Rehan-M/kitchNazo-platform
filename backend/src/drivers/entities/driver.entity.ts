import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order } from '../../orders/entities/order.entity';
import { User } from '../../users/entities/user.entity';
import { VehicleType } from '../enums/vehicle-type.enum';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Clerk user id (e.g. user_xxx) — primary identity for mobile driver app. */
  @Column({
    name: 'clerk_id',
    type: 'varchar',
    length: 255,
    unique: true,
    nullable: true,
  })
  clerkId: string | null;

  /** Legacy internal user FK — nullable for Clerk-first mobile registrations. */
  @Column({ name: 'user_id', type: 'uuid', unique: true, nullable: true })
  userId: string | null;

  @OneToOne(() => User, (user) => user.driverProfile, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ name: 'full_name', type: 'varchar', length: 255, nullable: true })
  fullName: string | null;

  @Column({ name: 'phone_number', type: 'varchar', length: 30, nullable: true })
  phoneNumber: string | null;

  @Column({
    name: 'vehicle_type',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  vehicleType: VehicleType | string | null;

  /** Legacy fields kept for admin approval / older clients. */
  @Column({ name: 'vehicle_make', type: 'varchar', length: 100, nullable: true })
  vehicleMake: string | null;

  @Column({
    name: 'vehicle_model',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  vehicleModel: string | null;

  @Column({ name: 'license_plate', type: 'varchar', length: 20 })
  licensePlate: string;

  @Column({ name: 'is_available', type: 'boolean', default: false })
  isAvailable: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'is_suspended', type: 'boolean', default: false })
  isSuspended: boolean;

  /** Live GPS — nullable until the driver app starts publishing location. */
  @Column({
    name: 'current_latitude',
    type: 'double precision',
    nullable: true,
  })
  currentLatitude: number | null;

  @Column({
    name: 'current_longitude',
    type: 'double precision',
    nullable: true,
  })
  currentLongitude: number | null;

  @OneToMany(() => Order, (order) => order.driver)
  orders: Order[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
