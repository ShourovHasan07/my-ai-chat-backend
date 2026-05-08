// src/messages/messages.controller.ts
import { Controller, Get, Post, Body, Param, Query, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MessagesService } from './messages.service';
import { ChatsService } from '../chats/chats.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/user.entity';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('messages')
@UseGuards(AuthGuard('jwt'))
export class MessagesController {
  constructor(
    private messagesService: MessagesService,
    private chatsService: ChatsService,
  ) {}

  /**
   * GET /api/messages/chat/:chatId - চ্যাটের মেসেজ পাওয়া
   */
  @Get('chat/:chatId')
  async getMessages(
    @Param('chatId') chatId: string,
    @GetUser() user: User,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    // সংখ্যায় রূপান্তর করুন (default values)
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 20;
    
    // NaN চেক করুন
    const safePage = isNaN(pageNumber) ? 1 : pageNumber;
    const safeLimit = isNaN(limitNumber) ? 20 : limitNumber;
    
    const result = await this.messagesService.getChatMessages(
      chatId, 
      user.id, 
      safePage, 
      safeLimit
    );
    
    return {
      success: true,
      data: result.messages,
      pagination: {
        total: result.total,
        page: safePage,
        limit: safeLimit,
        hasMore: result.hasMore,
      },
    };
  }

  /**
   * POST /api/messages - নতুন মেসেজ পাঠানো (REST API এর মাধ্যমে)
   */
  @Post()
  async sendMessage(@GetUser() user: User, @Body() sendMessageDto: SendMessageDto) {
    // চ্যাট তৈরি বা খোঁজা
    const chat = await this.chatsService.createOrGetChat(user.id, sendMessageDto.receiverId);
    
    // মেসেজ সেভ করা
    const message = await this.messagesService.saveMessage({
      content: sendMessageDto.content,
      senderId: user.id,
      receiverId: sendMessageDto.receiverId,
      chatId: chat.id,
      isRead: false,
      isAIGenerated: false,
    });

    return {
      success: true,
      message: 'মেসেজ পাঠানো হয়েছে',
      data: message,
    };
  }

  /**
   * PATCH /api/messages/chat/:chatId/read - সব মেসেজ রিড মার্ক করা
   */
  @Patch('chat/:chatId/read')
  async markAsRead(@Param('chatId') chatId: string, @GetUser() user: User) {
    await this.messagesService.markMessagesAsRead(chatId, user.id);
    return {
      success: true,
      message: 'মেসেজ রিড হিসেবে মার্ক করা হয়েছে',
    };
  }
}