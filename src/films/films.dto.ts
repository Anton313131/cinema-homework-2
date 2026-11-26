import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class CreateFilmDto {
  @ApiProperty({ example: 'Dune' })
  @IsString()
  title!: string;

  @ApiProperty({ type: 'integer', minimum: 1, example: 155 })
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  durationMinutes!: number;

  @ApiProperty({ type: 'integer', example: 2021 })
  @IsInt()
  @Min(-2_147_483_648)
  @Max(2_147_483_647)
  releaseYear!: number;
}

export class UpdateFilmDto extends PartialType(CreateFilmDto, {
  skipNullProperties: false,
}) {}

export class Film extends CreateFilmDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
}
