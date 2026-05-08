

// src/messages/dto/send-message.dto.ts
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class SendMessageDto {
  @IsUUID(4, { message: 'সঠিক রিসিভার আইডি দিন' })
  receiverId: string;

  @IsString({ message: 'মেসেজ কন্টেন্ট একটি স্ট্রিং হতে হবে' })
  @MaxLength(2000, { message: 'মেসেজ সর্বোচ্চ ২০০০ অক্ষরের হতে পারে' })
  content: string;
}