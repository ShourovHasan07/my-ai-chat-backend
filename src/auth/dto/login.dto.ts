

// src/auth/dto/login.dto.ts
import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'ইমেইল এড্রেস', example: 'robi@example.com' })
  @IsEmail({}, { message: 'সঠিক ইমেইল ফরম্যাট দিন' })
  email: string;

  @ApiProperty({ description: 'পাসওয়ার্ড', example: '123456' })
  @IsString({ message: 'পাসওয়ার্ড একটি স্ট্রিং হতে হবে' })
  password: string;
}