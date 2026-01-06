import {
  Controller,
  Get,
  Post,
  Delete,
  HttpStatus,
  Body,
  Param,
} from '@nestjs/common';
import { ChatService } from '../services/chat.service';
import { EventsGateway } from '../events.gateway';

@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  @Get('user-channels')
  async getUserChannels() {
    const channels = await this.chatService.getChannels(false);
    return {
      status: HttpStatus.OK,
      channels: channels,
    };
  }

  @Get('channels')
  async getChannels() {
    const channels = await this.chatService.getChannels(true);
    return {
      status: HttpStatus.OK,
      channels: channels,
    };
  }

  @Post('channels')
  async createChannel(@Body() body: { name: string }) {
    try {
      const channel = await this.chatService.createChannel(body.name);
      // Emit channelUpdate event to all connected clients
      this.eventsGateway.broadcastChannelUpdate();
      return {
        status: HttpStatus.CREATED,
        channel,
      };
    } catch (error) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: 'Failed to create channel',
        error: (error as Error).message,
      };
    }
  }

  @Delete('channels/:name')
  async deleteChannel(@Param('name') name: string) {
    try {
      const success = await this.chatService.deleteChannelByName(name);
      if (success) {
        // Emit channelUpdate event to all connected clients
        this.eventsGateway.broadcastChannelUpdate();
        return {
          status: HttpStatus.OK,
          message: 'Channel deleted successfully',
        };
      } else {
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Channel not found',
        };
      }
    } catch (error) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: 'Failed to delete channel',
        error: (error as Error).message,
      };
    }
  }
}
