import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { BookingSeatEntity } from './booking-seat.entity';
import { ShowingEntity } from './showing.entity';

@Entity('bookings')
export class BookingEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid', { name: 'showing_id' })
  showingId!: string;

  @Column('integer', { name: 'total_price' })
  totalPrice!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @ManyToOne(() => ShowingEntity, (showing) => showing.bookings, {
    nullable: false,
  })
  @JoinColumn({ name: 'showing_id' })
  showing!: Relation<ShowingEntity>;

  @OneToMany(() => BookingSeatEntity, (seat) => seat.booking)
  seats!: Relation<BookingSeatEntity[]>;
}
