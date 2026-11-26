import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { BookingEntity } from './booking.entity';
import { ShowingEntity } from './showing.entity';

@Entity('booking_seats')
@Index('booking_seats_showing_position_idx', ['showingId', 'row', 'seat'], {
  unique: true,
})
export class BookingSeatEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'booking_id' })
  bookingId!: string;

  @Column('uuid', { name: 'showing_id' })
  showingId!: string;

  @Column('integer')
  row!: number;

  @Column('integer')
  seat!: number;

  @ManyToOne(() => BookingEntity, (booking) => booking.seats, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'booking_id' })
  booking!: Relation<BookingEntity>;

  @ManyToOne(() => ShowingEntity, { nullable: false })
  @JoinColumn({ name: 'showing_id' })
  showing!: Relation<ShowingEntity>;
}
