import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import {
  Booking,
  CreateBookingDto,
  CreateShowingDto,
  Showing,
  ShowingQueryDto,
  seatKey,
} from './showings.dto';

@Injectable()
export class ShowingsService {
  private readonly showings: Showing[] = [];
  private readonly bookings: Booking[] = [];

  constructor(
    @Inject(forwardRef(() => FilmsService))
    private readonly films: FilmsService,
    @Inject(forwardRef(() => HallsService))
    private readonly halls: HallsService,
  ) {}

  hasFilm(id: string): boolean {
    return this.showings.some((showing) => showing.filmId === id);
  }

  hasHall(id: string): boolean {
    return this.showings.some((showing) => showing.hallId === id);
  }

  create(input: CreateShowingDto) {
    if (!this.films.find(input.filmId)) {
      throw new BadRequestException(`Unknown filmId: ${input.filmId}`);
    }
    if (!this.halls.find(input.hallId)) {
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

    const showing = {
      ...input,
      id: randomUUID(),
      startsAt: new Date(timestamp).toISOString(),
    };
    this.showings.push(showing);
    return showing;
  }

  list({ filmId, date }: ShowingQueryDto) {
    return this.showings
      .filter(
        (showing) =>
          (filmId === undefined || showing.filmId === filmId) &&
          (date === undefined || showing.startsAt.startsWith(date)),
      )
      .sort(
        (first, second) =>
          Date.parse(first.startsAt) - Date.parse(second.startsAt) ||
          first.id.localeCompare(second.id),
      )
      .map((showing) => this.describe(showing));
  }

  get(id: string) {
    return this.describe(this.findShowing(id));
  }

  seats(id: string) {
    const showing = this.findShowing(id);
    const hall = this.halls.findOne(showing.hallId);
    const occupied = this.occupiedSeats(id);
    return this.halls.layout(hall).map((seat) => ({
      ...seat,
      isBooked: occupied.has(seatKey(seat)),
    }));
  }

  listBookings() {
    return this.bookings;
  }

  bookingsFor(id: string) {
    this.findShowing(id);
    return this.bookings.filter((booking) => booking.showingId === id);
  }

  book(id: string, { seats }: CreateBookingDto) {
    const showing = this.findShowing(id);
    const hall = this.halls.findOne(showing.hallId);
    if (
      seats.some(({ row, seat }) => row > hall.rows || seat > hall.seatsPerRow)
    ) {
      throw new BadRequestException('A requested seat is outside the hall');
    }

    const occupied = this.occupiedSeats(id);
    if (seats.some((seat) => occupied.has(seatKey(seat)))) {
      throw new ConflictException('A requested seat is already booked');
    }

    const totalPrice = showing.price * seats.length;
    if (!Number.isSafeInteger(totalPrice)) {
      throw new BadRequestException('The booking total is too large');
    }

    const booking = { id: randomUUID(), showingId: id, seats, totalPrice };
    this.bookings.push(booking);
    return booking;
  }

  cancel(id: string): void {
    const index = this.bookings.findIndex((booking) => booking.id === id);
    if (index === -1) {
      throw new NotFoundException(`Booking ${id} was not found`);
    }
    this.bookings.splice(index, 1);
  }

  private findShowing(id: string): Showing {
    const showing = this.showings.find((entry) => entry.id === id);
    if (!showing) {
      throw new NotFoundException(`Showing ${id} was not found`);
    }
    return showing;
  }

  private describe({ filmId, hallId, ...showing }: Showing) {
    return {
      ...showing,
      filmTitle: this.films.findOne(filmId).title,
      hallName: this.halls.findOne(hallId).name,
    };
  }

  private occupiedSeats(id: string): Set<string> {
    return new Set(
      this.bookings
        .filter(({ showingId }) => showingId === id)
        .flatMap(({ seats }) => seats.map(seatKey)),
    );
  }
}
