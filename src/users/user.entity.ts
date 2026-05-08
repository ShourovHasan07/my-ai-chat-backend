// src/users/user.entity.ts
import { 
  Entity, Column, PrimaryGeneratedColumn, 
  CreateDateColumn, UpdateDateColumn, OneToMany 
} from 'typeorm';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ type: 'varchar', unique: true, nullable: false })
  email: string;

  @Column({ type: 'varchar', nullable: false })
  @Exclude()
  password: string;

  @Column({ type: 'varchar', nullable: true, default: null })
  avatar: string;

  @Column({ 
    type: 'enum', 
    enum: ['online', 'offline', 'busy', 'away'],
    default: 'offline'
  })
  status: string;

  @Column({ type: 'timestamp', nullable: true })
  lastSeen: Date;

  @Column({ type: 'boolean', default: false })
  aiModeEnabled: boolean;

  @Column({ type: 'int', default: 30 })
  aiReplyDelay: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // সম্পর্ক (Relationships) - লেজি লোডিং সহ
  @OneToMany(() => 'Chat', chat => chat.user1, { lazy: true })
  chatsAsUser1: Promise<any[]>;

  @OneToMany(() => 'Chat', chat => chat.user2, { lazy: true })
  chatsAsUser2: Promise<any[]>;

  @OneToMany(() => 'Message', message => message.sender, { lazy: true })
  sentMessages: Promise<any[]>;

  @OneToMany(() => 'Message', message => message.receiver, { lazy: true })
  receivedMessages: Promise<any[]>;
}