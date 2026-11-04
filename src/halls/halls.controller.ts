import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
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
import { CreateHallDto, Hall, HallWithSeats } from './halls.dto';
import { HallsService } from './halls.service';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly halls: HallsService) {}

  @Post()
  @ApiCreatedResponse({ type: Hall })
  @ApiBadRequestResponse({ description: 'Invalid hall fields' })
  @ApiConflictResponse({ description: 'Hall name already exists' })
  create(@Body() input: CreateHallDto): Hall {
    return this.halls.create(input);
  }

  @Get()
  @ApiOkResponse({ type: [Hall] })
  findAll(): Hall[] {
    return this.halls.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ type: HallWithSeats })
  @ApiNotFoundResponse({ description: 'Hall does not exist' })
  findOne(@Param('id') id: string): HallWithSeats {
    const hall = this.halls.findOne(id);
    return { ...hall, seats: this.halls.layout(hall) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Hall deleted' })
  @ApiNotFoundResponse({ description: 'Hall does not exist' })
  @ApiConflictResponse({ description: 'Showings reference this hall' })
  remove(@Param('id') id: string): void {
    this.halls.remove(id);
  }
}
