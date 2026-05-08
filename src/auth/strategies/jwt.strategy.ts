
// src/auth/strategies/jwt.strategy.ts - JWT ভেরিফিকেশন স্ট্র্যাটেজি
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {
    super({
      // হেডার থেকে Bearer টোকেন এক্সট্রাক্ট করা
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  /**
   * JWT টোকেন ভ্যালিডেট করা
   * Token ডিকোড করে ইউজার রিটার্ন করে
   */
  async validate(payload: any) {
    const user = await this.userRepository.findOne({ 
      where: { id: payload.sub },
      select: ['id', 'name', 'email', 'status', 'avatar', 'aiModeEnabled', 'aiReplyDelay', 'lastSeen']
    });
    
    if (!user) {
      throw new UnauthorizedException('ইউজার পাওয়া যায়নি');
    }
    
    return user;
  }
}