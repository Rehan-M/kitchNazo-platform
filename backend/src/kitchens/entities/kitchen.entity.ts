import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { MenuItem } from '../../menu-items/entities/menu-item.entity';
import { User } from '../../users/entities/user.entity';

export type KitchenLocation = {
  type: 'Point';
  coordinates: [number, number];
};

@Entity('kitchens')
export class Kitchen {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => User, (user) => user.kitchens, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'contact_email', type: 'varchar', length: 255, nullable: true })
  contactEmail: string | null;

  @Column({ type: 'varchar', length: 500 })
  address: string;

  @Column({ type: 'varchar', length: 100 })
  city: string;

  @Column({ type: 'float', nullable: true })
  latitude: number | null;

  @Column({ type: 'float', nullable: true })
  longitude: number | null;

  @Column({
    name: 'location',
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
    nullable: true,
  })
  location: KitchenLocation | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'is_suspended', type: 'boolean', default: false })
  isSuspended: boolean;

  @Column({ name: 'is_open', type: 'boolean', default: true })
  isOpen: boolean;

  /**
   * When the kitchen owner signed the Kitchen Vendor Agreement.
   * Required before the kitchen can be ACTIVE / open for orders.
   */
  @Column({
    name: 'vendor_agreement_signed_at',
    type: 'timestamptz',
    nullable: true,
  })
  vendorAgreementSignedAt: Date | null;

  @Column({ name: 'external_kitchen_id', type: 'varchar', length: 64, nullable: true, unique: true })
  externalKitchenId: string | null;

  @Column({ name: 'kitchen_images', type: 'jsonb', default: [] })
  kitchenImages: string[];

  @Column({ name: 'main_image_url', type: 'varchar', length: 2048, nullable: true })
  mainImageUrl: string | null;

  @Column({
    name: 'has_food_handling_certificate',
    type: 'boolean',
    default: false,
  })
  hasFoodHandlingCertificate: boolean;

  @Column({
    name: 'food_handling_certificate_url',
    type: 'varchar',
    length: 2048,
    nullable: true,
  })
  foodHandlingCertificateUrl: string | null;

  @Column({ name: 'logo_url', type: 'varchar', length: 2048, nullable: true })
  logoUrl: string | null;

  @Column({ name: 'banner_url', type: 'varchar', length: 2048, nullable: true })
  bannerUrl: string | null;

  @Column({ name: 'cuisine_type', type: 'varchar', length: 100, nullable: true })
  cuisineType: string | null;

  /** Initial menu categories / items captured during post-approval setup */
  @Column({ name: 'menu_structure', type: 'jsonb', default: [] })
  menuStructure: string[];

  /** Launch deals / promotions captured during post-approval setup */
  @Column({ name: 'active_promotions', type: 'jsonb', default: [] })
  activePromotions: string[];

  @OneToMany(() => MenuItem, (menuItem) => menuItem.kitchen)
  menuItems: MenuItem[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
