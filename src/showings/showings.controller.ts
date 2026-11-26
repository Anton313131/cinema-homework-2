import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  Booking,
  CreateBookingDto,
  CreateShowingDto,
  Showing,
  ShowingDetails,
  ShowingPage,
  ShowingQueryDto,
  ShowingSeat,
} from './showings.dto';
import { ShowingsService } from './showings.service';

@ApiTags('Showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showings: ShowingsService) {}

  @Post()
  @ApiCreatedResponse({ type: Showing, description: 'Showing created' })
  @ApiBadRequestResponse({
    description: 'Invalid fields, unknown reference, or past start time',
  })
  create(@Body() input: CreateShowingDto) {
    return this.showings.create(input);
  }

  @Get()
  @ApiOkResponse({
    type: ShowingPage,
    description: 'Page of matching showings in start time and ID order',
  })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  list(@Query() query: ShowingQueryDto) {
    return this.showings.list(query);
  }

  @Get(':id')
  @ApiOkResponse({
    type: ShowingDetails,
    description: 'Showing with film title and hall name',
  })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  get(@Param('id') id: string) {
    return this.showings.get(id);
  }

  @Get(':id/seats')
  @ApiOkResponse({
    type: [ShowingSeat],
    description: 'Hall seats with booking status for this showing',
  })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  seats(@Param('id') id: string) {
    return this.showings.seats(id);
  }

  @Get(':id/bookings')
  @ApiOkResponse({
    type: [Booking],
    description: 'Active bookings for this showing',
  })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  bookings(@Param('id') id: string) {
    return this.showings.bookingsFor(id);
  }

  @Post(':id/bookings')
  @ApiCreatedResponse({
    type: Booking,
    description: 'Seats booked with a total in kopecks',
  })
  @ApiBadRequestResponse({
    description: 'Invalid, duplicate, or out-of-bounds seats',
  })
  @ApiNotFoundResponse({ description: 'Showing not found' })
  @ApiConflictResponse({
    description: 'At least one requested seat is already booked',
  })
  book(@Param('id') id: string, @Body() input: CreateBookingDto) {
    return this.showings.book(id, input);
  }
}
