import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Shop } from '../../shops/entities/shop.entity';

@Entity('shop_categories')
export class ShopCategory {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Shop, (shop) => shop.categories)
  shop: Shop;

  @ApiProperty({ example: 'Vêtements' })
  @Column()
  name: string;
}
