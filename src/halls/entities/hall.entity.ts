import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ShowingEntity } from '../../showings/entities/showing.entity';

@Entity('halls')
@Unique('halls_name_key', ['name'])
export class HallEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('varchar')
  name!: string;

  @Column('integer')
  rows!: number;

  @Column('integer', { name: 'seats_per_row' })
  seatsPerRow!: number;

  @OneToMany(() => ShowingEntity, (showing) => showing.hall)
  showings!: Relation<ShowingEntity[]>;
}
