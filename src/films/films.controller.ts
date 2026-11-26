import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateFilmDto, Film, UpdateFilmDto } from './films.dto';
import { FilmsService } from './films.service';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly films: FilmsService) {}

  @Post()
  @ApiCreatedResponse({ type: Film })
  @ApiBadRequestResponse({ description: 'Invalid film fields' })
  create(@Body() input: CreateFilmDto): Promise<Film> {
    return this.films.create(input);
  }

  @Get()
  @ApiOkResponse({ type: [Film] })
  findAll(): Promise<Film[]> {
    return this.films.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ type: Film })
  @ApiNotFoundResponse({ description: 'Film does not exist' })
  findOne(@Param('id') id: string): Promise<Film> {
    return this.films.findOne(id);
  }

  @Patch(':id')
  @ApiOkResponse({ type: Film })
  @ApiBadRequestResponse({ description: 'Invalid film fields' })
  @ApiNotFoundResponse({ description: 'Film does not exist' })
  update(@Param('id') id: string, @Body() input: UpdateFilmDto): Promise<Film> {
    return this.films.update(id, input);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Film deleted' })
  @ApiNotFoundResponse({ description: 'Film does not exist' })
  @ApiConflictResponse({ description: 'Showings reference this film' })
  remove(@Param('id') id: string): Promise<void> {
    return this.films.remove(id);
  }
}
