// src/shops/entities/shop.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';
import { ShopCategory } from '../../shop_categories/entities/shop_category.entity';

@Entity('shops')
export class Shop {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, user => user.shops)
  user: User;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Product, product => product.shop)
  products: Product[];

  @OneToMany(() => ShopCategory, sc => sc.shop)
  categories: ShopCategory[];
}
