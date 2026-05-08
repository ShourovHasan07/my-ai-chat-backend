import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';  // ← Not এখানে ইম্পোর্ট করুন
import { User } from './user.entity';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateAISettingsDto } from './dto/update-ai-settings.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  /**
   * সব ইউজার পাওয়া (বর্তমান ইউজার ছাড়া)
   */
  async findAllUsers(currentUserId: string): Promise<User[]> {
    return this.userRepository.find({
      where: { id: Not(currentUserId) },  // ← Not এখন কাজ করবে
      select: ['id', 'name', 'email', 'avatar', 'status', 'lastSeen', 'aiModeEnabled'],
    });
  }

  /**
   * একটি ইউজার আইডি দিয়ে খোঁজা
   */
  async findUserById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'name', 'email', 'avatar', 'status', 'lastSeen', 'aiModeEnabled', 'aiReplyDelay'],
    });
    
    if (!user) {
      throw new NotFoundException('ইউজার পাওয়া যায়নি');
    }
    return user;
  }

  /**
   * ইউজার স্ট্যাটাস আপডেট করা
   */
  async updateStatus(userId: string, updateStatusDto: UpdateStatusDto): Promise<User> {
    const user = await this.findUserById(userId);
    user.status = updateStatusDto.status;
    user.lastSeen = new Date();
    
    const updated = await this.userRepository.save(user);
    this.logger.log(`ইউজার স্ট্যাটাস আপডেট: ${userId} -> ${updateStatusDto.status}`);
    
    return updated;
  }

  /**
   * AI সেটিংস আপডেট করা
   */
  async updateAISettings(userId: string, settingsDto: UpdateAISettingsDto): Promise<User> {
    const user = await this.findUserById(userId);
    
    if (settingsDto.aiModeEnabled !== undefined) {
      user.aiModeEnabled = settingsDto.aiModeEnabled;
    }
    if (settingsDto.aiReplyDelay !== undefined) {
      user.aiReplyDelay = settingsDto.aiReplyDelay;
    }
    
    const updated = await this.userRepository.save(user);
    this.logger.log(`AI সেটিংস আপডেট: ${userId} -> AI Mode: ${user.aiModeEnabled}, Delay: ${user.aiReplyDelay}s`);
    
    return updated;
  }
}