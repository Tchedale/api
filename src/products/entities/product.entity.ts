// src/products/entities/product.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';
import { Category } from '../../categories/entities/category.entity';
import { ShopCategory } from '../../shop_categories/entities/shop_category.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shop, shop => shop.products)
  shop: Shop;

  @ManyToOne(() => Category, { nullable: true })
  category: Category;

  @ManyToOne(() => ShopCategory, { nullable: true })
  shopCategory: ShopCategory;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column()
  stock: number;

  @Column({ default: true })
  isActive: boolean;
}
