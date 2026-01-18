import { Module } from '@nestjs/common';
import { OrderItemsController } from './order_items.controller';
import { OrderItemsService } from './order_items.service';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { OrderItem } from './entities/order_item.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([OrderItem]),
  ],
  controllers: [OrderItemsController],
  providers: [OrderItemsService]
})
export class OrderItemsModule {}
