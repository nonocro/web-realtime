import { Injectable } from '@nestjs/common';
import { Response } from 'express';

@Injectable()
export class LogsSSEService {
  private subscribers: Response[] = [];

  subscribe(res: Response) {
    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    const raw = res as unknown as import('http').ServerResponse;
    raw.flushHeaders();

    this.subscribers.push(res);

    // Remove subscriber when connection closes
    res.on('close', () => {
      const index = this.subscribers.indexOf(res);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    });
  }

  notifyNewLog(logData: any) {
    this.subscribers.forEach((res) => {
      res.write(`data: ${JSON.stringify(logData)}\n\n`);
    });
  }
}
