// src/main.ts - অ্যাপ্লিকেশনের এন্ট্রি পয়েন্ট
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // NestJS অ্যাপ্লিকেশন তৈরি করুন
  const app = await NestFactory.create(AppModule);
  
  // গ্লোবাল ভ্যালিডেশন পাইপ - সব রিকোয়েস্ট ভ্যালিডেট করবে
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,           // শুধুমাত্র DTO তে定义的 প্রপার্টি অনুমতি
    transform: true,           // রিকোয়েস্ট ডাটা অটোমেটিক্যালি ট্রান্সফর্ম করবে
    forbidNonWhitelisted: true, // অজানা প্রপার্টি আসলে error দেবে
  }));
  
  // CORS কনফিগারেশন - ফ্রন্টএন্ড থেকে API কল করার অনুমতি
  app.enableCors({
    origin: [process.env.CORS_ORIGIN || 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  
  // API প্রিফিক্স - সব API রুটের আগে /api যোগ করবে
  app.setGlobalPrefix('api');
  
  const port = process.env.PORT || 5000;
  await app.listen(port);
  
  logger.log(`🚀 সার্ভার চালু হয়েছে: http://localhost:${port}`);
  logger.log(`📡 WebSocket চালু হয়েছে: ws://localhost:${port}`);
  logger.log(`🌍 পরিবেশ: ${process.env.NODE_ENV}`);
}

bootstrap();