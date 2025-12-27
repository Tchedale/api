// src/shop-categories/entities/shop-category.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';

@Entity('shop_categories')
export class ShopCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shop, shop => shop.categories)
  shop: Shop;

  @Column()
  name: string;
}
