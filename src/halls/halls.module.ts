import { TypeOrmModule } from '@nestjs/typeorm';
import { HallEntity } from './entities/hall.entity';
import { Module } from '@nestjs/common';
import { HallsController } from './halls.controller';
import { HallsService } from './halls.service';

@Module({
  imports: [TypeOrmModule.forFeature([HallEntity])],
  controllers: [HallsController],
  providers: [HallsService],
  exports: [HallsService],
})
export class HallsModule {}
