// src/messages/message.entity.ts
import { 
  Entity, Column, PrimaryGeneratedColumn, 
  CreateDateColumn, ManyToOne, JoinColumn, Index 
} from 'typeorm';

@Entity('messages')
@Index(['chatId', 'createdAt'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'uuid' })
  senderId: string;

  @Column({ type: 'uuid' })
  receiverId: string;

  @Column({ type: 'uuid' })
  chatId: string;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'boolean', default: false })
  isAIGenerated: boolean;

  @CreateDateColumn()
  createdAt: Date;

  // সম্পর্ক - স্ট্রিং রেফারেন্স ব্যবহার করুন
  @ManyToOne(() => 'User', { lazy: true })
  @JoinColumn({ name: 'senderId' })
  sender: Promise<any>;

  @ManyToOne(() => 'User', { lazy: true })
  @JoinColumn({ name: 'receiverId' })
  receiver: Promise<any>;

  @ManyToOne(() => 'Chat', chat => chat.messages, { lazy: true })
  @JoinColumn({ name: 'chatId' })
  chat: Promise<any>;
}