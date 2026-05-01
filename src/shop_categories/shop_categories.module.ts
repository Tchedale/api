import { Module } from '@nestjs/common';
import { ShopCategoriesService } from './shop_categories.service';
import { ShopCategoriesController } from './shop_categories.controller';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { ShopCategory } from './entities/shop_category.entity';
import { Shop } from '../shops/entities/shop.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShopCategory, Shop])],
  providers: [ShopCategoriesService],
  controllers: [ShopCategoriesController],
  exports: [ShopCategoriesService],
})
export class ShopCategoriesModule {}
