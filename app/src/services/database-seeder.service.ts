import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../models/user';
import { Channel } from '../models/channel';

@Injectable()
export class DatabaseSeederService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Channel)
    private channelRepository: Repository<Channel>,
  ) {}

  async seed(): Promise<void> {
    await this.seedUsers();
    await this.seedChannels();
  }

  private async seedUsers(): Promise<void> {
    const count = await this.userRepository.count();
    if (count > 0) {
      return; // Database already seeded
    }

    const users = [
      {
        id: uuidv4(),
        username: 'admin',
        passwordHash:
          '$2a$12$N3fy5CESxN2ovfSMnW1dgOlA1nUNq3X6kUMe5S9m82V6mgdXTuIBu', // pwdadmin
        role: 'ADMIN' as const,
      },
      {
        id: uuidv4(),
        username: 'user1',
        passwordHash:
          '$2a$12$OQcSjXYDgjPWoGFh10GWVeoBoKEwPtnq0w3tUS4ZO1TQmuwmpQepK', // pwd1
        role: 'USER' as const,
      },
      {
        id: uuidv4(),
        username: 'user2',
        passwordHash:
          '$2a$12$PuJiPDYxtzV1ysIco20sGec46xF2iGacL8GXQRdw2A1X.t9PAFw5y', // pwd2
        role: 'USER' as const,
      },
    ];

    for (const user of users) {
      await this.userRepository.save(user);
    }

    console.log('Database seeded with default users');
  }

  private async seedChannels(): Promise<void> {
    const count = await this.channelRepository.count();
    if (count > 0) {
      return; // Database already seeded
    }

    const channels = [
      {
        id: uuidv4(),
        name: 'Lobby',
        isAdmin: false,
        members: [] as string[],
      },
      {
        id: uuidv4(),
        name: 'Private 1',
        isAdmin: false,
        members: [] as string[],
      },
      {
        id: uuidv4(),
        name: 'Private 2',
        isAdmin: false,
        members: [] as string[],
      },
      {
        id: uuidv4(),
        name: 'Private 3',
        isAdmin: false,
        members: [] as string[],
      },
      {
        id: uuidv4(),
        name: 'Support',
        isAdmin: true,
        members: [] as string[],
      },
    ];

    for (const channel of channels) {
      await this.channelRepository.save(channel);
    }

    console.log('Database seeded with default channels');
  }
}
