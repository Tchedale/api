import { Module } from '@nestjs/common';
import { ShopCategoriesService } from './shop_categories.service';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { ShopCategory } from './entities/shop_category.entity';

@Module({
  imports: [
        TypeOrmModule.forFeature([ShopCategory]),
      ],
  providers: [ShopCategoriesService]
})
export class ShopCategoriesModule {}