import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsObject,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Seat } from '../halls/halls.dto';

export class CreateShowingDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  filmId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsString()
  hallId!: string;

  @ApiProperty({ format: 'date-time' })
  @IsDateString({ strict: true, strictSeparator: true })
  @Matches(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/,
  )
  startsAt!: string;

  @ApiProperty({
    type: 'integer',
    minimum: 1,
    description: 'Price per seat in kopecks',
  })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  price!: number;
}

export class ShowingQueryDto {
  @ApiPropertyOptional()
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  filmId?: string;

  @ApiPropertyOptional({ format: 'date', description: 'Calendar day in UTC' })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;

  @ApiPropertyOptional({ type: 'integer', minimum: 1, default: 1 })
  @Transform(({ value }: { value: unknown }) => parsePageNumber(value))
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  page = 1;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @Transform(({ value }: { value: unknown }) => parsePageNumber(value))
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'asc' })
  @IsIn(['asc', 'desc'])
  sort: 'asc' | 'desc' = 'asc';
}

function parsePageNumber(value: unknown): number {
  return typeof value === 'string' && /^\d+$/.test(value)
    ? Number(value)
    : Number.NaN;
}

export class CreateBookingDto {
  @ApiProperty({ type: [Seat], minItems: 1 })
  @IsArray()
  @ArrayNotEmpty()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => Seat)
  @ArrayUnique(
    (seat: unknown) => (seat instanceof Seat ? seatKey(seat) : seat),
    { message: 'seats must contain unique coordinates' },
  )
  seats!: Seat[];
}

export function seatKey({ row, seat }: Seat): string {
  return `${row}:${seat}`;
}

export class Showing extends CreateShowingDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
}

export class ShowingDetails extends OmitType(Showing, ['filmId', 'hallId']) {
  @ApiProperty()
  filmTitle!: string;

  @ApiProperty()
  hallName!: string;
}

export class ShowingPage {
  @ApiProperty({ type: [ShowingDetails] })
  items!: ShowingDetails[];

  @ApiProperty({ type: 'integer' })
  total!: number;

  @ApiProperty({ type: 'integer' })
  page!: number;

  @ApiProperty({ type: 'integer' })
  limit!: number;
}

export class ShowingSeat extends Seat {
  @ApiProperty()
  isBooked!: boolean;
}

export class Booking extends CreateBookingDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  showingId!: string;

  @ApiProperty({ type: 'integer', description: 'Booking total in kopecks' })
  totalPrice!: number;
}
