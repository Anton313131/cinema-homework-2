import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { FilmEntity } from '../../films/entities/film.entity';
import { HallEntity } from '../../halls/entities/hall.entity';
import { BookingEntity } from './booking.entity';

@Entity('showings')
export class ShowingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'film_id' })
  filmId!: string;

  @Column('uuid', { name: 'hall_id' })
  hallId!: string;

  @Column('timestamptz', { name: 'starts_at' })
  startsAt!: Date;

  @Column('integer')
  price!: number;

  @ManyToOne(() => FilmEntity, (film) => film.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'film_id',
    foreignKeyConstraintName: 'showings_film_id_fkey',
  })
  film!: Relation<FilmEntity>;

  @ManyToOne(() => HallEntity, (hall) => hall.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'hall_id',
    foreignKeyConstraintName: 'showings_hall_id_fkey',
  })
  hall!: Relation<HallEntity>;

  @OneToMany(() => BookingEntity, (booking) => booking.showing)
  bookings!: Relation<BookingEntity[]>;
}
