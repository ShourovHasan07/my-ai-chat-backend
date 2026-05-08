// src/chats/chat.entity.ts
import { 
  Entity, Column, PrimaryGeneratedColumn, 
  CreateDateColumn, UpdateDateColumn, ManyToOne, 
  OneToMany, JoinColumn, Index 
} from 'typeorm';
import { User } from '../users/user.entity';
import { Message } from '../messages/message.entity';

@Entity('chats')
@Index(['user1Id', 'user2Id'], { unique: true })
export class Chat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user1Id: string;

  @Column({ type: 'uuid' })
  user2Id: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // ✅ eager: true ব্যবহার করুন - ডাটা সাথে সাথে লোড হবে
  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user1Id' })
  user1: User;

  // ✅ eager: true ব্যবহার করুন
  @ManyToOne(() => User, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user2Id' })
  user2: User;

  @OneToMany(() => Message, message => message.chat)
  messages: Message[];
}