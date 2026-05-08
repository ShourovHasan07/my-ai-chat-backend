// src/config/typeorm.config.ts
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';
import { Chat } from '../chats/chat.entity';
import { Message } from '../messages/message.entity';

export const typeOrmConfig = (configService: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST'),
  port: configService.get<number>('DB_PORT'),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_DATABASE'),
  entities: [User, Chat, Message],  // এই অর্ডার গুরুত্বপূর্ণ
  synchronize: configService.get('NODE_ENV') === 'development',
  logging: configService.get('NODE_ENV') === 'development',
  ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
  
  // গুরুত্বপূর্ণ: এই অপশনগুলো যোগ করুন
  migrationsRun: false,
  dropSchema: false,
  migrations: [],
  subscribers: [],
  
  // কানেকশন পুলিং
  extra: {
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  },
  
  // রেট্রি লজিক
  retryAttempts: 3,
  retryDelay: 3000,
  
  // সার্কুলার ডিপেন্ডেন্সি এড়াতে
  autoLoadEntities: false,
});