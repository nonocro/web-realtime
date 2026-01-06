import type { Response } from 'express';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CounterLongPollingService {
  private counterSubscribers: Set<Response> = new Set();
  private counter: number = 0;

  getCounter(): number {
    return this.counter;
  }

  incrementCounter(): number {
    return ++this.counter;
  }

  subscribeToCounter(res: Response): void {
    this.counterSubscribers.add(res);

    res.on('close', () => {
      this.counterSubscribers.delete(res);
    });
  }

  notifyCounterSubscribers(counter: number): void {
    this.counterSubscribers.forEach((res) => {
      res.json({
        status: '200',
        counter,
      });
    });
    this.counterSubscribers.clear();
  }
}
