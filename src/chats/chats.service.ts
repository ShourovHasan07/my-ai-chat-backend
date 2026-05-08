// src/chats/chats.service.ts
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Chat } from './chat.entity';
import { User } from '../users/user.entity';
import { Message } from '../messages/message.entity';

@Injectable()
export class ChatsService {
  private readonly logger = new Logger(ChatsService.name);

  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  /**
   * ইউজারের সব চ্যাট পাওয়া
   */
  async getUserChats(userId: string): Promise<any[]> {
    const chats = await this.chatRepository.find({
      where: [
        { user1Id: userId },
        { user2Id: userId },
      ],
      relations: ['user1', 'user2'],
      order: { updatedAt: 'DESC' },
    });

    const enrichedChats = await Promise.all(
      chats.map(async (chat) => {
        const otherUser = chat.user1Id === userId ? chat.user2 : chat.user1;
        
        if (!otherUser) {
          this.logger.warn(`Other user not found for chat ${chat.id}`);
          return null;
        }

        const lastMessage = await this.messageRepository.findOne({
          where: { chatId: chat.id },
          order: { createdAt: 'DESC' },
        });

        const unreadCount = await this.messageRepository.count({
          where: {
            chatId: chat.id,
            receiverId: userId,
            isRead: false,
          },
        });

        return {
          id: chat.id,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            email: otherUser.email,
            avatar: otherUser.avatar || null,
            status: otherUser.status || 'offline',
            aiModeEnabled: otherUser.aiModeEnabled || false,
            lastSeen: otherUser.lastSeen,
          },
          lastMessage: lastMessage ? {
            id: lastMessage.id,
            content: lastMessage.content,
            createdAt: lastMessage.createdAt,
            isAIGenerated: lastMessage.isAIGenerated || false,
            isRead: lastMessage.isRead,
            senderId: lastMessage.senderId,
          } : null,
          unreadCount,
          updatedAt: chat.updatedAt,
        };
      })
    );

    return enrichedChats.filter(chat => chat !== null);
  }

  /**
   * নতুন চ্যাট তৈরি করা (বা ইতিমধ্যে থাকলে রিটার্ন)
   */
  async createOrGetChat(user1Id: string, user2Id: string): Promise<Chat> {
    this.logger.log(`Creating or getting chat between ${user1Id} and ${user2Id}`);
    
    const users = await this.userRepository.find({
      where: { id: In([user1Id, user2Id]) },
    });

    if (users.length !== 2) {
      throw new NotFoundException('User not found');
    }

    let chat = await this.chatRepository.findOne({
      where: [
        { user1Id, user2Id },
        { user1Id: user2Id, user2Id: user1Id },
      ],
    });

    if (chat) {
      this.logger.log(`Existing chat found: ${chat.id}`);
      return chat;
    }

    const newChat = this.chatRepository.create({
      user1Id,
      user2Id,
    });

    const savedChat = await this.chatRepository.save(newChat);
    this.logger.log(`New chat created: ${savedChat.id}`);
    
    return savedChat;
  }

  /**
   * একটি নির্দিষ্ট চ্যাটের তথ্য পাওয়া ✅ সম্পূর্ণ সমাধান
   */
  async getChatById(chatId: string, userId: string): Promise<any> {
    this.logger.log(`Getting chat by id: ${chatId} for user: ${userId}`);
    
    // 1. চ্যাট খোঁজা
    const chat = await this.chatRepository.findOne({
      where: [
        { id: chatId, user1Id: userId },
        { id: chatId, user2Id: userId },
      ],
    });

    if (!chat) {
      this.logger.error(`Chat not found: ${chatId}`);
      throw new NotFoundException('Chat not found');
    }

    // 2. ইউজারদের তথ্য আলাদাভাবে আনুন
    const user1 = await this.userRepository.findOne({ where: { id: chat.user1Id } });
    const user2 = await this.userRepository.findOne({ where: { id: chat.user2Id } });

    if (!user1 || !user2) {
      this.logger.error(`Users not found for chat: ${chatId}`);
      throw new NotFoundException('Users not found');
    }

    // 3. অন্য ইউজার বের করুন
    const otherUser = chat.user1Id === userId ? user2 : user1;

    // 4. মেসেজ গুলো আলাদাভাবে লোড করুন (এখানে error fix করা হয়েছে)
    let messages: any[] = [];
    try {
      messages = await this.messageRepository.find({
        where: { chatId: chat.id },
        order: { createdAt: 'ASC' },
      });
      this.logger.log(`Found ${messages.length} messages for chat ${chatId}`);
    } catch (error) {
      this.logger.error(`Error loading messages: ${error.message}`);
      messages = []; // খালি array সেট করুন
    }

    // 5. লাস্ট মেসেজ বের করুন (সেফলি - array check সহ)
    const lastMessage = messages && messages.length > 0 ? messages[messages.length - 1] : null;

    // 6. আনরিড কাউন্ট
    let unreadCount = 0;
    try {
      unreadCount = await this.messageRepository.count({
        where: {
          chatId: chat.id,
          receiverId: userId,
          isRead: false,
        },
      });
    } catch (error) {
      this.logger.error(`Error counting unread: ${error.message}`);
      unreadCount = 0;
    }

    // 7. রেসপন্স তৈরি করুন
    const response = {
      id: chat.id,
      otherUser: {
        id: otherUser.id,
        name: otherUser.name,
        email: otherUser.email,
        avatar: otherUser.avatar || null,
        status: otherUser.status || 'offline',
        lastSeen: otherUser.lastSeen,
        aiModeEnabled: otherUser.aiModeEnabled || false,
      },
      lastMessage: lastMessage ? {
        id: lastMessage.id,
        content: lastMessage.content,
        createdAt: lastMessage.createdAt,
        isAIGenerated: lastMessage.isAIGenerated || false,
        isRead: lastMessage.isRead,
        senderId: lastMessage.senderId,
      } : null,
      unreadCount,
      messages: messages || [], // সব মেসেজ (খালি array হলে [])
    };

    this.logger.log(`Successfully returned chat data for ${chatId}`);
    return response;
  }

  /**
   * চ্যাট ডিলিট করা
   */
  async deleteChat(chatId: string, userId: string): Promise<void> {
    const chat = await this.chatRepository.findOne({
      where: [
        { id: chatId, user1Id: userId },
        { id: chatId, user2Id: userId },
      ],
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    await this.messageRepository.delete({ chatId: chat.id });
    await this.chatRepository.delete(chat.id);
    
    this.logger.log(`Chat deleted: ${chatId} by user ${userId}`);
  }
}