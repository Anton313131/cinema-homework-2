import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { Repository } from 'typeorm';
import { isPostgresError } from '../common/postgres-error';
import { HallEntity } from './entities/hall.entity';
import type { CreateHallDto, Hall, Seat } from './halls.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(HallEntity)
    private readonly halls: Repository<HallEntity>,
  ) {}

  async create(input: CreateHallDto): Promise<Hall> {
    try {
      return await this.halls.save(this.halls.create(input));
    } catch (error) {
      if (isPostgresError(error, '23505', 'halls_name_key')) {
        throw new ConflictException(`Hall name "${input.name}" already exists`);
      }
      throw error;
    }
  }

  findAll(): Promise<Hall[]> {
    return this.halls.find();
  }

  find(id: string): Promise<Hall | null> {
    return isUUID(id) ? this.halls.findOneBy({ id }) : Promise.resolve(null);
  }

  async findOne(id: string): Promise<Hall> {
    const hall = await this.find(id);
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

  async remove(id: string): Promise<void> {
    try {
      if (!isUUID(id) || !(await this.halls.delete(id)).affected) {
        throw new NotFoundException(`Hall ${id} does not exist`);
      }
    } catch (error) {
      if (isPostgresError(error, '23503', 'showings_hall_id_fkey')) {
        throw new ConflictException(`Showings reference hall ${id}`);
      }
      throw error;
    }
  }
}
