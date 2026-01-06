import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 255, unique: true })
  username: string;

  @Column('varchar', { length: 255 })
  passwordHash: string;

  @Column('enum', { enum: ['ADMIN', 'USER'], default: 'USER' })
  role: 'ADMIN' | 'USER';
}
