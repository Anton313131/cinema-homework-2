import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { isPostgresError } from '../common/postgres-error';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { BookingSeatEntity } from './entities/booking-seat.entity';
import { BookingEntity } from './entities/booking.entity';
import { ShowingEntity } from './entities/showing.entity';
import {
  Booking,
  CreateBookingDto,
  CreateShowingDto,
  Showing,
  ShowingDetails,
  ShowingPage,
  ShowingQueryDto,
  seatKey,
} from './showings.dto';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectRepository(ShowingEntity)
    private readonly showings: Repository<ShowingEntity>,
    @InjectRepository(BookingEntity)
    private readonly bookings: Repository<BookingEntity>,
    @InjectRepository(BookingSeatEntity)
    private readonly bookingSeats: Repository<BookingSeatEntity>,
    private readonly films: FilmsService,
    private readonly halls: HallsService,
    private readonly dataSource: DataSource,
  ) {}

  async create(input: CreateShowingDto): Promise<Showing> {
    if (!(await this.films.find(input.filmId))) {
      throw new BadRequestException(`Unknown filmId: ${input.filmId}`);
    }
    if (!(await this.halls.find(input.hallId))) {
      throw new BadRequestException(`Unknown hallId: ${input.hallId}`);
    }

    const timestamp = Date.parse(
      /(?:Z|[+-]\d{2}:?\d{2})$/.test(input.startsAt)
        ? input.startsAt
        : `${input.startsAt}Z`,
    );
    if (!Number.isFinite(timestamp) || timestamp <= Date.now()) {
      throw new BadRequestException(
        'startsAt must be a valid future date-time',
      );
    }

    try {
      const showing = await this.showings.save(
        this.showings.create({ ...input, startsAt: new Date(timestamp) }),
      );
      return {
        ...input,
        id: showing.id,
        startsAt: showing.startsAt.toISOString(),
      };
    } catch (error) {
      if (isPostgresError(error, '23503', 'showings_film_id_fkey')) {
        throw new BadRequestException(`Unknown filmId: ${input.filmId}`);
      }
      if (isPostgresError(error, '23503', 'showings_hall_id_fkey')) {
        throw new BadRequestException(`Unknown hallId: ${input.hallId}`);
      }
      throw error;
    }
  }

  async list({
    filmId,
    date,
    page,
    limit,
    sort,
  }: ShowingQueryDto): Promise<ShowingPage> {
    if (filmId !== undefined && !isUUID(filmId)) {
      return { items: [], total: 0, page, limit };
    }
    const query = this.showings
      .createQueryBuilder('showing')
      .innerJoinAndSelect('showing.film', 'film')
      .innerJoinAndSelect('showing.hall', 'hall')
      .orderBy('showing.startsAt', sort === 'asc' ? 'ASC' : 'DESC')
      .addOrderBy('showing.id', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit);

    if (filmId !== undefined) {
      query.andWhere('showing.filmId = :filmId', { filmId });
    }
    if (date !== undefined) {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(start.getTime() + 86_400_000);
      query.andWhere('showing.startsAt >= :start AND showing.startsAt < :end', {
        start,
        end,
      });
    }

    const [showings, total] = await query.getManyAndCount();
    return {
      items: showings.map((showing) => this.describe(showing)),
      total,
      page,
      limit,
    };
  }

  async get(id: string) {
    return this.describe(await this.findShowing(id));
  }

  async seats(id: string) {
    const { hall } = await this.findShowing(id);
    const occupied = new Set(
      (await this.bookingSeats.findBy({ showingId: id })).map(seatKey),
    );
    return this.halls.layout(hall).map((seat) => ({
      ...seat,
      isBooked: occupied.has(seatKey(seat)),
    }));
  }

  async listBookings() {
    const bookings = await this.bookings.find({ relations: { seats: true } });
    return bookings.map((booking) => this.describeBooking(booking));
  }

  async bookingsFor(id: string) {
    await this.findShowing(id);
    const bookings = await this.bookings.find({
      where: { showingId: id },
      relations: { seats: true },
    });
    return bookings.map((booking) => this.describeBooking(booking));
  }

  async book(id: string, { seats }: CreateBookingDto): Promise<Booking> {
    const { hall, price } = await this.findShowing(id);
    if (
      seats.some(({ row, seat }) => row > hall.rows || seat > hall.seatsPerRow)
    ) {
      throw new BadRequestException('A requested seat is outside the hall');
    }

    const totalPrice = price * seats.length;
    if (totalPrice > 2_147_483_647) {
      throw new BadRequestException('The booking total is too large');
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const booking = await manager.save(
          manager.create(BookingEntity, { showingId: id, totalPrice }),
        );
        const orderedSeats = [...seats].sort(
          (first, second) => first.row - second.row || first.seat - second.seat,
        );
        await manager.insert(
          BookingSeatEntity,
          orderedSeats.map(({ row, seat }) => ({
            bookingId: booking.id,
            showingId: id,
            row,
            seat,
          })),
        );
        return { id: booking.id, showingId: id, totalPrice, seats };
      });
    } catch (error) {
      if (
        isPostgresError(error, '23505', 'booking_seats_showing_position_idx')
      ) {
        throw new ConflictException('A requested seat is already booked');
      }
      throw error;
    }
  }

  async cancel(id: string): Promise<void> {
    if (!isUUID(id) || !(await this.bookings.delete(id)).affected) {
      throw new NotFoundException(`Booking ${id} was not found`);
    }
  }

  private async findShowing(id: string): Promise<ShowingEntity> {
    const showing = isUUID(id)
      ? await this.showings.findOne({
          where: { id },
          relations: { film: true, hall: true },
        })
      : null;
    if (!showing) {
      throw new NotFoundException(`Showing ${id} was not found`);
    }
    return showing;
  }

  private describe(showing: ShowingEntity): ShowingDetails {
    return {
      id: showing.id,
      startsAt: showing.startsAt.toISOString(),
      price: showing.price,
      filmTitle: showing.film.title,
      hallName: showing.hall.name,
    };
  }

  private describeBooking({
    id,
    showingId,
    totalPrice,
    seats,
  }: BookingEntity): Booking {
    return {
      id,
      showingId,
      totalPrice,
      seats: seats.map(({ row, seat }) => ({ row, seat })),
    };
  }
}
