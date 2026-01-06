import {
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CounterLongPollingService } from '../services/counter-long-polling.service';

@Controller('counter')
export class CounterController {
  constructor(
    private readonly counterLongPollingService: CounterLongPollingService,
  ) {}

  @Get('subscribe')
  subscribeToCounterLongPolling(@Res() res: Response) {
    this.counterLongPollingService.subscribeToCounter(res);
  }

  @Get('increment')
  incrementCounter() {
    const counter = this.counterLongPollingService.incrementCounter();

    if (counter === null) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error incrementing counter',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    // Notify all subscribers of the counter change
    this.counterLongPollingService.notifyCounterSubscribers(counter);

    return {
      status: HttpStatus.OK,
      counter,
    };
  }
}
