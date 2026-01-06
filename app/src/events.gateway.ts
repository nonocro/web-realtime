import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AppService } from './services/app.service';
import { LogsService } from './services/logs.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private clientUsernames: Map<string, string> = new Map();
  private clientRooms: Map<string, string> = new Map();
  private clientLastMessageTime: Map<string, number> = new Map();
  private readonly COOLDOWN_MS = 1500;

  constructor(
    private readonly appService: AppService,
    private readonly logsService: LogsService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    void this.logsService.info(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    const username = this.clientUsernames.get(client.id) || 'Anonymous';
    const room = this.clientRooms.get(client.id);

    this.clientUsernames.delete(client.id);
    this.clientRooms.delete(client.id);
    this.clientLastMessageTime.delete(client.id);

    if (room) {
      this.server.to(room).emit('userLeft', {
        username,
        room,
      });
    }

    void this.logsService.info(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    client: Socket,
    data: { room: string; username: string },
  ): void {
    const { room, username } = data;

    // Leave previous room if any
    const previousRoom = this.clientRooms.get(client.id);
    if (previousRoom) {
      void client.leave(previousRoom);
      console.log(`${username} left room: ${previousRoom}`);
      void this.logsService.info(`${username} left room: ${previousRoom}`);
    }

    // Join new room
    void client.join(room);
    this.clientUsernames.set(client.id, username);
    this.clientRooms.set(client.id, room);

    console.log(`${username} joined room: ${room}`);
    void this.logsService.info(`${username} joined room: ${room}`);
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    client: Socket,
    data: { room: string; username: string },
  ): void {
    const { room, username } = data;

    void client.leave(room);
    this.clientRooms.delete(client.id);

    console.log(`${username} left room: ${room}`);
    void this.logsService.info(`${username} left room: ${room}`);
  }

  @SubscribeMessage('message')
  handleMessage(
    client: Socket,
    data: { room: string; username: string; message: string },
  ): void {
    const { room, username, message } = data;

    if (!room) {
      console.warn(`Message received without room from ${username}`);
      return;
    }

    // Anti-flood protection
    const now = Date.now();
    const lastMessageTime = this.clientLastMessageTime.get(client.id) || 0;

    if (now - lastMessageTime < this.COOLDOWN_MS) {
      console.warn(`Flood attempt from ${username} (${client.id})`);
      void this.logsService.warn(`Flood attempt from ${username}`);
      return;
    }

    this.clientLastMessageTime.set(client.id, now);
    console.log(`Message from ${username} in ${room}: ${message}`);

    // Emit message only to clients in the same room
    this.server.to(room).emit('message', {
      username,
      message,
      room,
      timestamp: new Date().toISOString(),
    });
  }

  @SubscribeMessage('typing')
  handleTyping(client: Socket, data: { room: string; username: string }): void {
    const { room, username } = data;

    if (!room) {
      console.warn(`Typing event received without room from ${username}`);
      return;
    }

    // Broadcast typing indicator to all clients in the same room except sender
    client.to(room).emit('typing', {
      username,
      room,
    });
  }

  broadcastChannelUpdate(): void {
    // Broadcast to all connected clients that channels have been updated
    this.server.emit('channelUpdate', {
      timestamp: new Date().toISOString(),
    });
  }
}
