import { Injectable } from '@nestjs/common';
import { Response } from 'express';
import { ChannelRepository } from '../repositories/channel.repository';
import { Channel } from '../models/channel';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChatService {
  constructor(private channelRepository: ChannelRepository) {}

  async getChannels(isAdmin: boolean): Promise<string[]> {
    const channels = isAdmin
      ? await this.channelRepository.findAll()
      : await this.channelRepository.findUserChannels();

    return channels.map((c) => c.name);
  }

  async createChannel(name: string): Promise<Channel> {
    const newChannel = new Channel();
    newChannel.id = uuidv4();
    newChannel.name = name;
    newChannel.isAdmin = false;
    newChannel.members = [];

    return this.channelRepository.create(newChannel);
  }

  async deleteChannel(id: string): Promise<boolean> {
    return this.channelRepository.delete(id);
  }

  async deleteChannelByName(name: string): Promise<boolean> {
    const channel = await this.channelRepository.findByName(name);
    if (!channel) return false;
    return this.channelRepository.delete(channel.id);
  }
}
