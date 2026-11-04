import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ShowingsService } from '../showings/showings.service';
import type { CreateHallDto, Hall, Seat } from './halls.dto';

export type { Seat } from './halls.dto';

@Injectable()
export class HallsService {
  private readonly halls: Hall[] = [];

  constructor(
    @Inject(forwardRef(() => ShowingsService))
    private readonly showings: ShowingsService,
  ) {}

  create(input: CreateHallDto): Hall {
    if (this.halls.some((hall) => hall.name === input.name)) {
      throw new ConflictException(`Hall name "${input.name}" already exists`);
    }
    const hall: Hall = { ...input, id: randomUUID() };
    this.halls.push(hall);
    return hall;
  }

  findAll(): Hall[] {
    return [...this.halls];
  }

  find(id: string): Hall | undefined {
    return this.halls.find((hall) => hall.id === id);
  }

  findOne(id: string): Hall {
    const hall = this.find(id);
    if (!hall) {
      throw new NotFoundException(`Hall ${id} does not exist`);
    }
    return hall;
  }

  layout(hall: Hall): Seat[] {
    const seats: Seat[] = [];
    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }
    return seats;
  }

  remove(id: string): void {
    const hall = this.findOne(id);
    if (this.showings.hasHall(id)) {
      throw new ConflictException(`Showings reference hall ${id}`);
    }
    this.halls.splice(this.halls.indexOf(hall), 1);
  }
}
