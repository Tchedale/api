import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Shop } from '../../shops/entities/shop.entity';
import { Category } from '../../categories/entities/category.entity';
import { ShopCategory } from '../../shop_categories/entities/shop_category.entity';

@Entity('products')
export class Product {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shop, (shop) => shop.products)
  shop: Shop;

  @ManyToOne(() => Category, { nullable: true })
  category: Category;

  @ManyToOne(() => ShopCategory, { nullable: true })
  shopCategory: ShopCategory;

  @ApiProperty({ example: 'Smartphone Samsung Galaxy' })
  @Column()
  name: string;

  @ApiPropertyOptional({ example: 'Excellent smartphone' })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ example: 299.99 })
  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ example: 50 })
  @Column()
  stock: number;

  @ApiPropertyOptional({ type: [String], example: ['https://example.com/img.jpg'] })
  @Column({ type: 'simple-array', nullable: true })
  images: string[];

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;
}
