import { Injectable } from '@nestjs/common';
import { Log } from '../models/log';
import { LogRepository } from '../repositories/log.repository';
import { LogsSSEService } from './logs-sse.service';

@Injectable()
export class LogsService {
  constructor(
    private logRepository: LogRepository,
    private logsSSEService: LogsSSEService,
  ) {}

  private getFormattedTimestamp(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  async addLog(
    message: string,
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' = 'INFO',
  ): Promise<void> {
    const log = new Log();
    log.level = level;
    log.message = message;

    await this.logRepository.create(log);

    // Notify SSE subscribers
    this.logsSSEService.notifyNewLog({
      timestamp: this.getFormattedTimestamp(),
      level,
      message,
    });

    // Also log to console
    console.log(`[${level}] ${message}`);
  }

  async info(message: string): Promise<void> {
    await this.addLog(message, 'INFO');
  }

  async warn(message: string): Promise<void> {
    await this.addLog(message, 'WARN');
  }

  async error(message: string): Promise<void> {
    await this.addLog(message, 'ERROR');
  }

  async debug(message: string): Promise<void> {
    await this.addLog(message, 'DEBUG');
  }

  async getLogs(): Promise<Log[]> {
    return this.logRepository.findAll();
  }

  async getLogsByLevel(
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
  ): Promise<Log[]> {
    return this.logRepository.findByLevel(level);
  }

  async getRecentLogs(count: number): Promise<Log[]> {
    return this.logRepository.findRecent(count);
  }

  async clearLogs(): Promise<void> {
    await this.logRepository.clear();
  }
}
