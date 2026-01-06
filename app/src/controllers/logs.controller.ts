import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import type { Response } from 'express';
import { LogsService } from '../services/logs.service';
import { LogsSSEService } from '../services/logs-sse.service';
import { Log } from '../models/log';

interface LogsResponse {
  status: number;
  logs: Log[];
}

@Controller('logs')
export class LogsController {
  constructor(
    private readonly logsService: LogsService,
    private readonly logsSSEService: LogsSSEService,
  ) {}

  @Get('')
  async getLogs(): Promise<LogsResponse> {
    const logs = await this.logsService.getLogs();

    return {
      status: HttpStatus.OK,
      logs,
    };
  }

  @Get('subscribe')
  subscribeToLogs(@Res() res: Response) {
    console.log('Client requesting SSE subscription');
    this.logsSSEService.subscribe(res);
    // Don't return anything, the response is handled by the SSE service
  }
}
