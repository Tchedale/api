import { Module } from '@nestjs/common';
import { CommissionsService } from './commissions.service';
import { Commission } from './entities/commission.entity';
import { Shop } from '../shops/entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { CommissionsController } from './commissions.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Commission, Shop])],
  providers: [CommissionsService],
  controllers: [CommissionsController],
  exports: [CommissionsService],
})
export class CommissionsModule {}
