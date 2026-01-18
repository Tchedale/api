import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { Order } from './entities/order.entity';

@Module({
  imports: [
      TypeOrmModule.forFeature([Order]),
    ],
  providers: [OrdersService],
  controllers: [OrdersController]
})
export class OrdersModule {}
