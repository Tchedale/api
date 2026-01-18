import { Module } from '@nestjs/common';
import { CommissionsService } from './commissions.service';
import { Commission } from './entities/commission.entity';
import { TypeOrmModule } from '@nestjs/typeorm/dist/typeorm.module';
import { CommissionsController } from './commissions.controller';
@Module({
  imports: [
    TypeOrmModule.forFeature([Commission]),
  ],
  providers: [CommissionsService],
  controllers: [CommissionsController]
})
export class CommissionsModule {}