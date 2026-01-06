import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from '../models/log';

@Injectable()
export class LogRepository {
  constructor(
    @InjectRepository(Log)
    private readonly repository: Repository<Log>,
  ) {}

  /**
   * Add a new log
   */
  async create(log: Omit<Log, 'id'>): Promise<Log> {
    return this.repository.save(log);
  }

  /**
   * Get all logs
   */
  async findAll(): Promise<Log[]> {
    return this.repository.find({ order: { timestamp: 'DESC' } });
  }

  /**
   * Get logs by level
   */
  async findByLevel(
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG',
  ): Promise<Log[]> {
    return this.repository.find({
      where: { level },
      order: { timestamp: 'DESC' },
    });
  }

  /**
   * Get last N logs
   */
  async findRecent(count: number): Promise<Log[]> {
    return this.repository.find({
      order: { timestamp: 'DESC' },
      take: count,
    });
  }

  /**
   * Clear all logs
   */
  async clear(): Promise<void> {
    await this.repository.delete({});
  }

  /**
   * Get total log count
   */
  async count(): Promise<number> {
    return this.repository.count();
  }
}
