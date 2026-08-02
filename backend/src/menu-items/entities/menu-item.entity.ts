import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Kitchen } from '../../kitchens/entities/kitchen.entity';

@Entity('menu_items')
export class MenuItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'kitchen_id', type: 'uuid', nullable: true })
  kitchenId: string | null;

  @Column({ name: 'external_kitchen_id', type: 'varchar', length: 64, nullable: true })
  externalKitchenId: string | null;

  @ManyToOne(() => Kitchen, (kitchen) => kitchen.menuItems, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'kitchen_id' })
  kitchen: Kitchen | null;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, default: 'Specials' })
  category: string;

  @Column({ name: 'image_url', type: 'varchar', length: 2048, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ name: 'is_vegetarian', type: 'boolean', default: false })
  isVegetarian: boolean;

  @Column({ name: 'is_halal', type: 'boolean', default: false })
  isHalal: boolean;

  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
