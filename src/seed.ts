import { Logger } from '@nestjs/common';
import dataSource from './database/data-source';
import { FilmEntity } from './films/entities/film.entity';
import { HallEntity } from './halls/entities/hall.entity';
import { BookingSeatEntity } from './showings/entities/booking-seat.entity';
import { BookingEntity } from './showings/entities/booking.entity';
import { ShowingEntity } from './showings/entities/showing.entity';

const films = [
  {
    id: 'a1000000-0000-4000-8000-000000000001',
    title: 'The Grand Budapest Hotel',
    durationMinutes: 99,
    releaseYear: 2014,
  },
  {
    id: 'a1000000-0000-4000-8000-000000000002',
    title: 'Spirited Away',
    durationMinutes: 125,
    releaseYear: 2001,
  },
] satisfies Partial<FilmEntity>[];

const halls = [
  {
    id: 'a2000000-0000-4000-8000-000000000001',
    name: 'Seed Hall A',
    rows: 5,
    seatsPerRow: 8,
  },
  {
    id: 'a2000000-0000-4000-8000-000000000002',
    name: 'Seed Hall B',
    rows: 4,
    seatsPerRow: 6,
  },
] satisfies Partial<HallEntity>[];

const showings = [1, 2, 3, 4].map((day) => ({
  id: `a3000000-0000-4000-8000-00000000000${day}`,
  filmId: films[(day - 1) % films.length].id,
  hallId: halls[(day - 1) % halls.length].id,
  startsAt: new Date(Date.UTC(2099, 5, day, 17)),
  price: 12000,
}));

async function seed(): Promise<void> {
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .insert()
        .into(FilmEntity)
        .values(films)
        .orIgnore()
        .execute();
      await manager
        .createQueryBuilder()
        .insert()
        .into(HallEntity)
        .values(halls)
        .orIgnore()
        .execute();
      await manager
        .createQueryBuilder()
        .insert()
        .into(ShowingEntity)
        .values(showings)
        .orIgnore()
        .execute();

      const booking = {
        id: 'a4000000-0000-4000-8000-000000000001',
        showingId: showings[0].id,
        totalPrice: showings[0].price,
      };
      const inserted = await manager
        .createQueryBuilder()
        .insert()
        .into(BookingEntity)
        .values(booking)
        .orIgnore()
        .returning('id')
        .execute();
      const returnedIds: unknown = inserted.raw;
      if (Array.isArray(returnedIds) && returnedIds.length > 0) {
        await manager.insert(BookingSeatEntity, {
          bookingId: booking.id,
          showingId: booking.showingId,
          row: 1,
          seat: 1,
        });
      }
    });
  } finally {
    await dataSource.destroy();
  }
}

const logger = new Logger('Seed');
seed().then(
  () => logger.log('Cinema fixtures are ready'),
  (error: unknown) => {
    logger.error(error);
    process.exitCode = 1;
  },
);
