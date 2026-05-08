// src/messages/messages.service.ts
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './message.entity';
import { Chat } from '../chats/chat.entity';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
  ) {}

  /**
   * একটি চ্যাটের সব মেসেজ পাওয়া (পেজিনেশন সহ)
   */
  async getChatMessages(
    chatId: string,
    userId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ messages: Message[]; total: number; hasMore: boolean }> {
    // চ্যাটে ইউজার access আছে কিনা চেক
    const chat = await this.chatRepository.findOne({
      where: [
        { id: chatId, user1Id: userId },
        { id: chatId, user2Id: userId },
      ],
    });

    if (!chat) {
      throw new NotFoundException('চ্যাট পাওয়া যায়নি');
    }

    // skip calculate করুন
    const skip = (page - 1) * limit;
    
    const [messages, total] = await this.messageRepository.findAndCount({
      where: { chatId },
      relations: ['sender', 'receiver'],
      order: { createdAt: 'DESC' },
      skip: skip,
      take: limit,
    });

    return {
      messages: messages.reverse(), // নতুন থেকে পুরনো ক্রমে
      total,
      hasMore: page * limit < total,
    };
  }

  /**
   * মেসেজ সেভ করা
   */
  async saveMessage(messageData: Partial<Message>): Promise<Message> {
    const message = this.messageRepository.create(messageData);
    return this.messageRepository.save(message);
  }

  /**
   * মেসেজ রিড হিসেবে মার্ক করা
   */
  async markMessagesAsRead(chatId: string, userId: string): Promise<void> {
    await this.messageRepository.update(
      {
        chatId,
        receiverId: userId,
        isRead: false,
      },
      { isRead: true },
    );
  }
}