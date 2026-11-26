import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { ShowingEntity } from '../../showings/entities/showing.entity';

@Entity('films')
export class FilmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('varchar')
  title!: string;

  @Column('integer', { name: 'duration_minutes' })
  durationMinutes!: number;

  @Column('integer', { name: 'release_year' })
  releaseYear!: number;

  @OneToMany(() => ShowingEntity, (showing) => showing.film)
  showings!: Relation<ShowingEntity[]>;
}
