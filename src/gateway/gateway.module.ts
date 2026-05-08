
// src/gateway/gateway.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatGateway } from './chat.gateway';
import { User } from '../users/user.entity';
import { Message } from '../messages/message.entity';
import { Chat } from '../chats/chat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Message, Chat])],
  providers: [ChatGateway],
  exports: [ChatGateway],
})
export class GatewayModule {}