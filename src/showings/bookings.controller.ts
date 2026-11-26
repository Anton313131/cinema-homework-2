import { Controller, Delete, Get, HttpCode, Param } from '@nestjs/common';
import {
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Booking } from './showings.dto';
import { ShowingsService } from './showings.service';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly showings: ShowingsService) {}

  @Get()
  @ApiOkResponse({ type: [Booking], description: 'All active bookings' })
  list() {
    return this.showings.listBookings();
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'Booking cancelled and seats released' })
  @ApiNotFoundResponse({ description: 'Booking not found' })
  cancel(@Param('id') id: string) {
    return this.showings.cancel(id);
  }
}
