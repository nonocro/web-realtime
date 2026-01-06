import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('logs')
export class Log {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  timestamp: Date;

  @Column('enum', { enum: ['INFO', 'WARN', 'ERROR', 'DEBUG'], default: 'INFO' })
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

  @Column('text')
  message: string;
}
