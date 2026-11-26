import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class CreateHallDto {
  @ApiProperty({ example: 'Hall 1' })
  @IsString()
  name!: string;

  @ApiProperty({ type: 'integer', minimum: 1, example: 3 })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  rows!: number;

  @ApiProperty({ type: 'integer', minimum: 1, example: 5 })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  seatsPerRow!: number;
}

export class Hall extends CreateHallDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
}

export class Seat {
  @ApiProperty({ type: 'integer', minimum: 1, example: 1 })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  row!: number;

  @ApiProperty({ type: 'integer', minimum: 1, example: 2 })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  seat!: number;
}

export class HallWithSeats extends Hall {
  @ApiProperty({ type: [Seat] })
  seats!: Seat[];
}
