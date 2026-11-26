import { BookingEntity } from './entities/booking.entity';
import { BookingSeatEntity } from './entities/booking-seat.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShowingEntity } from './entities/showing.entity';
import { Module } from '@nestjs/common';
import { FilmsModule } from '../films/films.module';
import { HallsModule } from '../halls/halls.module';
import { BookingsController } from './bookings.controller';
import { ShowingsController } from './showings.controller';
import { ShowingsService } from './showings.service';

@Module({
  imports: [
    FilmsModule,
    HallsModule,
    TypeOrmModule.forFeature([ShowingEntity, BookingEntity, BookingSeatEntity]),
  ],
  controllers: [ShowingsController, BookingsController],
  providers: [ShowingsService],
  exports: [ShowingsService],
})
export class ShowingsModule {}
