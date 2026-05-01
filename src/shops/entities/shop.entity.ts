import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Product } from '../../products/entities/product.entity';
import { ShopCategory } from '../../shop_categories/entities/shop_category.entity';

@Entity('shops')
export class Shop {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.shops)
  user: User;

  @ApiProperty({ example: 'Ma Boutique Tech' })
  @Column()
  name: string;

  @ApiPropertyOptional({ example: 'Spécialiste en électronique' })
  @Column({ nullable: true })
  description: string;

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @Column({ nullable: true })
  logo: string;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Product, (product) => product.shop)
  products: Product[];

  @OneToMany(() => ShopCategory, (sc) => sc.shop)
  categories: ShopCategory[];
}
