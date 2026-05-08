// src/auth/dto/register.dto.ts
import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'ইউজারের নাম', example: 'রবি হাসান' })
  @IsString({ message: 'নাম একটি স্ট্রিং হতে হবে' })
  @MinLength(2, { message: 'নাম কমপক্ষে ২ অক্ষরের হতে হবে' })
  @MaxLength(50, { message: 'নাম সর্বোচ্চ ৫০ অক্ষরের হতে পারে' })
  name: string;

  @ApiProperty({ description: 'ইমেইল এড্রেস', example: 'robi@example.com' })
  @IsEmail({}, { message: 'সঠিক ইমেইল ফরম্যাট দিন' })
  email: string;

  @ApiProperty({ description: 'পাসওয়ার্ড', example: '123456' })
  @IsString({ message: 'পাসওয়ার্ড একটি স্ট্রিং হতে হবে' })
  @MinLength(6, { message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' })
  @MaxLength(50, { message: 'পাসওয়ার্ড সর্বোচ্চ ৫০ অক্ষরের হতে পারে' })
//   @Matches(/^(?=.*[a-zA-Z])(?=.*[0-9])/, {
//     message: 'পাসওয়ার্ডে কমপক্ষে একটি অক্ষর এবং একটি সংখ্যা থাকতে হবে',
//   })
  password: string;
}