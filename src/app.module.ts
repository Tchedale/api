import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ShopsModule } from './shops/shops.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { CommissionsService } from './commissions/commissions.service';
import { CommissionsController } from './commissions/commissions.controller';
import { ClientsModule } from './clients/clients.module';
import { AddressesModule } from './addresses/addresses.module';
import { ShopCategoriesModule } from './shop_categories/shop_categories.module';
import { OrderItemsModule } from './order_items/order_items.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: false,
      logging: true,
    }),

    UsersModule,

    AuthModule,

    ShopsModule,

    CategoriesModule,

    ProductsModule,

    OrdersModule,

    PaymentsModule,

    ClientsModule,

    AddressesModule,

    ShopCategoriesModule,

    OrderItemsModule,
  ],
  providers: [CommissionsService],
  controllers: [CommissionsController],
})
export class AppModule {}
