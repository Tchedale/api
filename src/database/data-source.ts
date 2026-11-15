import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Client } from '../clients/entities/client.entity';
import { Address } from '../addresses/entities/address.entity';
import { Shop } from '../shops/entities/shop.entity';
import { ShopCategory } from '../shop_categories/entities/shop_category.entity';
import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../order_items/entities/order_item.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Commission } from '../commissions/entities/commission.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || process.env.DB_PASSWORD || 'admin',
  database: process.env.DB_NAME || 'tchedale',

  entities: [
    User,
    Client,
    Address,
    Shop,
    ShopCategory,
    Category,
    Product,
    Order,
    OrderItem,
    Payment,
    Commission,
  ],
  // entities: ['src/**/*.entity.ts'],

  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: process.env.DB_LOGGING === 'true',
});
