import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository, DeleteResult } from 'typeorm';
import { Channel } from '../models/channel';

@Injectable()
export class ChannelRepository {
  constructor(
    @InjectRepository(Channel)
    private readonly repository: Repository<Channel>,
  ) {}

  /**
   * Find channel by ID
   */
  async findById(id: string): Promise<Channel | null> {
    return await this.repository.findOne({ where: { id } });
  }

  /**
   * Find channel by name
   */
  async findByName(name: string): Promise<Channel | null> {
    return await this.repository.findOne({ where: { name } });
  }

  /**
   * Get all channels
   */
  async findAll(): Promise<Channel[]> {
    return await this.repository.find();
  }

  /**
   * Get non-admin channels
   */
  async findUserChannels(): Promise<Channel[]> {
    return await this.repository.find({ where: { isAdmin: false } });
  }

  /**
   * Create new channel
   */
  async create(channel: Channel): Promise<Channel> {
    return await this.repository.save(channel);
  }

  /**
   * Update channel
   */
  async update(id: string, updates: Partial<Channel>): Promise<Channel | null> {
    await this.repository.update(id, updates);
    return this.findById(id);
  }

  /**
   * Delete channel
   */
  async delete(id: string): Promise<boolean> {
    const result: DeleteResult = await this.repository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * Add member to channel
   */
  async addMember(channelId: string, memberId: string): Promise<boolean> {
    const channel = await this.findById(channelId);
    if (!channel) return false;

    if (!channel.members.includes(memberId)) {
      channel.members.push(memberId);
      await this.repository.save(channel);
    }
    return true;
  }

  /**
   * Remove member from channel
   */
  async removeMember(channelId: string, memberId: string): Promise<boolean> {
    const channel = await this.findById(channelId);
    if (!channel) return false;

    const index = channel.members.indexOf(memberId);
    if (index === -1) return false;

    channel.members.splice(index, 1);
    await this.repository.save(channel);
    return true;
  }
}
