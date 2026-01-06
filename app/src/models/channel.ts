import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('channels')
export class Channel {
  @PrimaryColumn('uuid')
  id: string;

  @Column('varchar', { length: 255, unique: true })
  name: string;

  @Column('boolean', { default: false })
  isAdmin: boolean;

  @Column('simple-array', { default: '' })
  members: string[];
}
