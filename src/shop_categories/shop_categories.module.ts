import { Module } from '@nestjs/common';
import { ShopCategoriesService } from './shop_categories.service';

@Module({
  providers: [ShopCategoriesService]
})
export class ShopCategoriesModule {}