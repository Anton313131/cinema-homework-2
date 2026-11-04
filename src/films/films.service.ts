import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ShowingsService } from '../showings/showings.service';
import type { CreateFilmDto, Film, UpdateFilmDto } from './films.dto';

@Injectable()
export class FilmsService {
  private readonly films: Film[] = [];

  constructor(
    @Inject(forwardRef(() => ShowingsService))
    private readonly showings: ShowingsService,
  ) {}

  create(input: CreateFilmDto): Film {
    const film: Film = { ...input, id: randomUUID() };
    this.films.push(film);
    return film;
  }

  findAll(): Film[] {
    return [...this.films];
  }

  find(id: string): Film | undefined {
    return this.films.find((film) => film.id === id);
  }

  findOne(id: string): Film {
    const film = this.find(id);
    if (!film) {
      throw new NotFoundException(`Film ${id} does not exist`);
    }
    return film;
  }

  update(id: string, input: UpdateFilmDto): Film {
    const film = this.findOne(id);
    Object.assign(film, input);
    return film;
  }

  remove(id: string): void {
    const film = this.findOne(id);
    if (this.showings.hasFilm(id)) {
      throw new ConflictException(`Showings reference film ${id}`);
    }
    this.films.splice(this.films.indexOf(film), 1);
  }
}
