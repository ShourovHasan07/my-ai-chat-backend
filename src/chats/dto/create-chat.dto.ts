
// src/chats/dto/create-chat.dto.ts
import { IsUUID } from 'class-validator';

export class CreateChatDto {
  @IsUUID(4, { message: 'সঠিক ইউজার আইডি দিন' })
  userId: string;
}