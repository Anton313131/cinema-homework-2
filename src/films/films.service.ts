import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { isPostgresError } from '../common/postgres-error';
import { FilmEntity } from './entities/film.entity';
import type { CreateFilmDto, Film, UpdateFilmDto } from './films.dto';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(FilmEntity)
    private readonly films: Repository<FilmEntity>,
  ) {}

  create(input: CreateFilmDto): Promise<Film> {
    return this.films.save(this.films.create(input));
  }

  findAll(): Promise<Film[]> {
    return this.films.find();
  }

  find(id: string): Promise<Film | null> {
    return isUUID(id) ? this.films.findOneBy({ id }) : Promise.resolve(null);
  }

  async findOne(id: string): Promise<Film> {
    const film = await this.find(id);
    if (!film) {
      throw new NotFoundException(`Film ${id} does not exist`);
    }
    return film;
  }

  async update(id: string, input: UpdateFilmDto): Promise<Film> {
    if (
      isUUID(id) &&
      Object.values(input).some((value) => value !== undefined)
    ) {
      await this.films.update(id, input);
    }
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    try {
      if (!isUUID(id) || !(await this.films.delete(id)).affected) {
        throw new NotFoundException(`Film ${id} does not exist`);
      }
    } catch (error) {
      if (isPostgresError(error, '23503', 'showings_film_id_fkey')) {
        throw new ConflictException(`Showings reference film ${id}`);
      }
      throw error;
    }
  }
}
