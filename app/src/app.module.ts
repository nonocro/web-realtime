import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './controllers/app.controller';
import { AppService } from './services/app.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { CounterLongPollingService } from './services/counter-long-polling.service';
import { LogsSSEService } from './services/logs-sse.service';
import { ChatService } from './services/chat.service';
import { LogsService } from './services/logs.service';
import { EventsGateway } from './events.gateway';
import { ChatController } from './controllers/chat.controller';
import { CounterController } from './controllers/counter.controller';
import { LogsController } from './controllers/logs.controller';
import { AuthenticationService } from './services/authentification.service';
import { AuthenticationController } from './controllers/authentication.controller';
import { UserRepository } from './repositories/user.repository';
import { LogRepository } from './repositories/log.repository';
import { ChannelRepository } from './repositories/channel.repository';
import { User } from './models/user';
import { Log } from './models/log';
import { Channel } from './models/channel';
import { DatabaseSeederService } from './services/database-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'postgres',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'realtime_db',
      entities: [User, Log, Channel],
      synchronize: true, // Auto-create tables (development only)
      logging: true,
    }),
    TypeOrmModule.forFeature([User, Log, Channel]),
    JwtModule.register({
      secret: 'iwwH4BmBKFCuICnqbtUW1QyWvS03pdZMaHZcjCcI3nw',
      signOptions: { expiresIn: '24h' },
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'clients'),
      serveRoot: '/front',
    }),
  ],
  controllers: [
    AppController,
    ChatController,
    CounterController,
    AuthenticationController,
    LogsController,
  ],
  providers: [
    AppService,
    CounterLongPollingService,
    LogsSSEService,
    ChatService,
    LogsService,
    AuthenticationService,
    EventsGateway,
    UserRepository,
    LogRepository,
    ChannelRepository,
    DatabaseSeederService,
  ],
})
export class AppModule {}
