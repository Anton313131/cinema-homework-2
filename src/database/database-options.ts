import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { FilmEntity } from '../films/entities/film.entity';
import { HallEntity } from '../halls/entities/hall.entity';
import { BookingSeatEntity } from '../showings/entities/booking-seat.entity';
import { BookingEntity } from '../showings/entities/booking.entity';
import { ShowingEntity } from '../showings/entities/showing.entity';
import type { Environment } from './environment';

export function databaseOptions({
  DB_HOST,
  DB_PORT,
  DB_USERNAME,
  DB_PASSWORD,
  DB_DATABASE,
}: Omit<Environment, 'PORT'>): DataSourceOptions {
  return {
    type: 'postgres',
    host: DB_HOST,
    port: DB_PORT,
    username: DB_USERNAME,
    password: DB_PASSWORD,
    database: DB_DATABASE,
    entities: [
      FilmEntity,
      HallEntity,
      ShowingEntity,
      BookingEntity,
      BookingSeatEntity,
    ],
    migrations: [join(__dirname, 'migrations', '*{.ts,.js}')],
    synchronize: false,
    uuidExtension: 'pgcrypto',
  };
}
