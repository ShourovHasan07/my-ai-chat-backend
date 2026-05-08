// src/chats/chats.controller.ts
import { Controller, Get, Post, Body, Param, Delete, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatsService } from './chats.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../users/user.entity';
import { CreateChatDto } from './dto/create-chat.dto';

@Controller('chats')
@UseGuards(AuthGuard('jwt'))
export class ChatsController {
  constructor(private chatsService: ChatsService) {}

  // GET /chats - সব চ্যাট পাওয়া
  @Get()
  async getUserChats(@GetUser() user: User) {
    const chats = await this.chatsService.getUserChats(user.id);
    return {
      success: true,
      data: chats,
    };
  }

  // POST /chats - নতুন চ্যাট তৈরি
  @Post()
  async createChat(@GetUser() user: User, @Body() createChatDto: CreateChatDto) {
    const chat = await this.chatsService.createOrGetChat(user.id, createChatDto.userId);
    return {
      success: true,
      message: 'চ্যাট তৈরি হয়েছে',
      data: chat,
    };
  }

  // GET /chats/:id - একটি নির্দিষ্ট চ্যাট পাওয়া
  @Get(':id')
  async getChatById(@Param('id') id: string, @GetUser() user: User) {
    const chat = await this.chatsService.getChatById(id, user.id);
    return {
      success: true,
      data: chat,
    };
  }

  // DELETE /chats/:id - চ্যাট ডিলিট
  @Delete(':id')
  async deleteChat(@Param('id') id: string, @GetUser() user: User) {
    await this.chatsService.deleteChat(id, user.id);
    return {
      success: true,
      message: 'চ্যাট ডিলিট করা হয়েছে',
    };
  }
}