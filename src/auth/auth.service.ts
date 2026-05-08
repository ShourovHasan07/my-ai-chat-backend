

// src/auth/auth.service.ts - অথেনটিকেশন লজিক
import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  /**
   * ইউজার রেজিস্ট্রেশন
   */
  async register(registerDto: RegisterDto): Promise<{ user: Partial<User>; token: string }> {
    this.logger.log(`নতুন ইউজার রেজিস্ট্রেশন করছে: ${registerDto.email}`);
    
    const { name, email, password } = registerDto;

    // ১. চেক করা - ইমেইল ইতিমধ্যে ব্যবহার হয়েছে কিনা
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      this.logger.warn(`রেজিস্ট্রেশন ব্যর্থ: ইমেইল ইতিমধ্যে আছে - ${email}`);
      throw new ConflictException('এই ইমেইলে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে');
    }

    // ২. পাসওয়ার্ড হ্যাশ করা (bcrypt দিয়ে এনক্রিপ্ট)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // ৩. নতুন ইউজার তৈরি করা
    const user = this.userRepository.create({
      name,
      email,
      password: hashedPassword,
      status: 'offline',
      aiModeEnabled: false,
      aiReplyDelay: 30,
    });

    await this.userRepository.save(user);
    this.logger.log(`ইউজার সফলভাবে রেজিস্ট্রেশন করেছে: ${user.id}`);

    // ৪. JWT টোকেন জেনারেট করা
    const token = this.generateToken(user);

    // ৫. পাসওয়ার্ড বাদ দিয়ে ইউজার ডাটা রিটার্ন
    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  /**
   * ইউজার লগইন
   */
  async login(loginDto: LoginDto): Promise<{ user: Partial<User>; token: string }> {
    this.logger.log(`লগইন রিকোয়েস্ট: ${loginDto.email}`);
    
    const { email, password } = loginDto;

    // ১. ইউজার খোঁজা
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      this.logger.warn(`লগইন ব্যর্থ: ইউজার নেই - ${email}`);
      throw new UnauthorizedException('ভুল ইমেইল বা পাসওয়ার্ড');
    }

    // ২. পাসওয়ার্ড যাচাই করা
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(`লগইন ব্যর্থ: ভুল পাসওয়ার্ড - ${email}`);
      throw new UnauthorizedException('ভুল ইমেইল বা পাসওয়ার্ড');
    }

    // ৩. শেষবার দেখা সময় আপডেট
    user.lastSeen = new Date();
    await this.userRepository.save(user);

    // ৪. টোকেন জেনারেট
    const token = this.generateToken(user);
    this.logger.log(`ইউজার লগইন করেছে: ${user.id}`);

    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  /**
   * JWT টোকেন জেনারেট করা
   */
  private generateToken(user: User): string {
    const payload = { 
      sub: user.id,      // subject = ইউজার আইডি
      email: user.email, 
      name: user.name 
    };
    return this.jwtService.sign(payload);
  }
}