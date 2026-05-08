// src/gateway/chat.gateway.ts - WebSocket Gateway for real-time chat
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Message } from '../messages/message.entity';
import { Chat } from '../chats/chat.entity';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: 'chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('ChatGateway');
  private connectedUsers: Map<string, { socketId: string; userId: string }> = new Map();

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
  ) {}

  /**
   * ক্লায়েন্ট কানেক্ট হলে - ইউজার অনলাইন মার্ক করুন
   */
  async handleConnection(client: Socket) {
    const userId = client.handshake.auth.userId;
    if (userId) {
      this.connectedUsers.set(client.id, { socketId: client.id, userId });
      
      // ইউজারের স্ট্যাটাস অনলাইন করুন
      await this.userRepository.update(userId, { status: 'online', lastSeen: new Date() });
      
      // সব ক্লায়েন্টকে জানান
      this.server.emit('userStatusChanged', { userId, status: 'online' });
      
      // অনলাইন ইউজারদের লিস্ট পাঠান
      const onlineUserIds = Array.from(this.connectedUsers.values()).map(u => u.userId);
      this.server.emit('onlineUsers', onlineUserIds);
      
      this.logger.log(`✅ ক্লায়েন্ট কানেক্টেড: ${client.id} (User: ${userId})`);
    }
  }

  /**
   * ক্লায়েন্ট ডিসকানেক্ট হলে - ইউজার অফলাইন মার্ক করুন
   */
  async handleDisconnect(client: Socket) {
    const userInfo = this.connectedUsers.get(client.id);
    if (userInfo) {
      await this.userRepository.update(userInfo.userId, { status: 'offline', lastSeen: new Date() });
      this.server.emit('userStatusChanged', { userId: userInfo.userId, status: 'offline' });
      this.connectedUsers.delete(client.id);
      
      // আপডেটেড অনলাইন ইউজার লিস্ট
      const onlineUserIds = Array.from(this.connectedUsers.values()).map(u => u.userId);
      this.server.emit('onlineUsers', onlineUserIds);
      
      this.logger.log(`❌ ক্লায়েন্ট ডিসকানেক্টেড: ${client.id} (User: ${userInfo.userId})`);
    }
  }

  /**
   * মেসেজ পাঠানোর ইভেন্ট
   */
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { receiverId: string; content: string },
    @ConnectedSocket() client: Socket,
  ) {
    const senderInfo = this.connectedUsers.get(client.id);
    if (!senderInfo) {
      client.emit('error', { message: 'আপনি কানেক্টেড নন' });
      return;
    }

    const { receiverId, content } = data;
    const senderId = senderInfo.userId;

    try {
      // চ্যাট খোঁজা বা তৈরি করা
      let chat = await this.chatRepository.findOne({
        where: [
          { user1Id: senderId, user2Id: receiverId },
          { user1Id: receiverId, user2Id: senderId },
        ],
      });

      if (!chat) {
        chat = this.chatRepository.create({
          user1Id: senderId,
          user2Id: receiverId,
        });
        await this.chatRepository.save(chat);
        this.logger.log(`নতুন চ্যাট তৈরি: ${chat.id}`);
      }

      // মেসেজ সেভ করা
      const message = this.messageRepository.create({
        content,
        senderId,
        receiverId,
        chatId: chat.id,
        isRead: false,
        isAIGenerated: false,
      });
      await this.messageRepository.save(message);

      // মেসেজ ডাটা (সম্পর্কসহ)
      const messageData = {
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        receiverId: message.receiverId,
        chatId: message.chatId,
        isRead: message.isRead,
        isAIGenerated: message.isAIGenerated,
        createdAt: message.createdAt,
      };

      // রিসিভার অনলাইন কিনা চেক
      const receiverSocket = Array.from(this.connectedUsers.values()).find(
        u => u.userId === receiverId
      );

      // সেন্ডারকে কনফার্মেশন
      client.emit('messageSent', { success: true, message: messageData });

      // রিসিভারকে মেসেজ পাঠানো (যদি অনলাইন থাকে)
      if (receiverSocket) {
        this.server.to(receiverSocket.socketId).emit('newMessage', messageData);
        this.logger.log(`মেসেজ ডেলিভারি: ${senderId} -> ${receiverId}`);
      } else {
        // অফলাইন ইউজারের জন্য পুশ নোটিফিকেশন (পরে ইমপ্লিমেন্ট)
        this.logger.log(`মেসেজ সংরক্ষিত (রিসিভার অফলাইন): ${receiverId}`);
      }

      // AI মোড চেক করা (রিসিভার ব্যস্ত থাকলে)
      const receiver = await this.userRepository.findOne({ where: { id: receiverId } });
      if (receiver && receiver.aiModeEnabled) {
        this.logger.log(`🤖 AI মোড অন: ${receiverId} - AI রেসপন্স ট্রিগার হবে`);
        // এখানে AI সার্ভিস কল করবেন (পরে যোগ করা হবে)
      }
    } catch (error) {
      this.logger.error(`মেসেজ পাঠাতে এরর: ${error.message}`);
      client.emit('messageSent', { success: false, error: error.message });
    }
  }

  /**
   * টাইপিং ইন্ডিকেটর ইভেন্ট
   */
  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { receiverId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const senderInfo = this.connectedUsers.get(client.id);
    if (!senderInfo) return;

    const receiverSocket = Array.from(this.connectedUsers.values()).find(
      u => u.userId === data.receiverId
    );

    if (receiverSocket) {
      this.server.to(receiverSocket.socketId).emit('typing', {
        userId: senderInfo.userId,
        isTyping: data.isTyping,
      });
    }
  }

  /**
   * ইউজার স্ট্যাটাস আপডেট ইভেন্ট
   */
  @SubscribeMessage('updateStatus')
  async handleStatusUpdate(
    @MessageBody() data: { status: 'online' | 'offline' | 'busy' | 'away' },
    @ConnectedSocket() client: Socket,
  ) {
    const userInfo = this.connectedUsers.get(client.id);
    if (!userInfo) return;

    await this.userRepository.update(userInfo.userId, { status: data.status });
    this.server.emit('userStatusChanged', { userId: userInfo.userId, status: data.status });
    
    this.logger.log(`স্ট্যাটাস আপডেট: ${userInfo.userId} -> ${data.status}`);
  }

  /**
   * AI সেটিংস আপডেট ইভেন্ট
   */
  @SubscribeMessage('updateAISettings')
  async handleAISettings(
    @MessageBody() data: { aiModeEnabled: boolean; aiReplyDelay: number },
    @ConnectedSocket() client: Socket,
  ) {
    const userInfo = this.connectedUsers.get(client.id);
    if (!userInfo) return;

    await this.userRepository.update(userInfo.userId, {
      aiModeEnabled: data.aiModeEnabled,
      aiReplyDelay: data.aiReplyDelay,
    });

    client.emit('aiSettingsUpdated', data);
    this.logger.log(`AI সেটিংস আপডেট: ${userInfo.userId} -> Mode: ${data.aiModeEnabled}, Delay: ${data.aiReplyDelay}s`);
  }
}