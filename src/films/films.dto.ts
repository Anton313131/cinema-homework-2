import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsNumber, IsString, Min } from 'class-validator';

export class CreateFilmDto {
  @ApiProperty({ example: 'Dune' })
  @IsString()
  title!: string;

  @ApiProperty({ type: 'integer', minimum: 1, example: 155 })
  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @ApiProperty({ example: 2021 })
  @IsNumber()
  releaseYear!: number;
}

export class UpdateFilmDto extends PartialType(CreateFilmDto, {
  skipNullProperties: false,
}) {}

export class Film extends CreateFilmDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
}
