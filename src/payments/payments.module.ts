import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { Payment } from './entities/payment.entity';

@Module({
  imports: [
        TypeOrmModule.forFeature([Payment]),
      ],
  providers: [PaymentsService],
  controllers: [PaymentsController]
})
export class PaymentsModule {}
