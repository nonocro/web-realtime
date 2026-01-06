import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  private counter: number = 0;

  getHello(): string {
    return 'Hello World!';
  }

  getCurrentTime(): string {
    return new Date().toISOString();
  }
}
