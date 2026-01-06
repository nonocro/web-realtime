import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { AppService } from '../services/app.service';

@Controller()
export class AppController {
  private lastValue = 0;

  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('/time')
  getCurrentTime() {
    const currentTime = this.appService.getCurrentTime();

    if (currentTime === null) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Error retrieving time',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      status: HttpStatus.OK,
      value: this.lastValue++,
      currentTime,
    };
  }
}
