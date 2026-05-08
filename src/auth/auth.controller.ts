

// src/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode, HttpStatus, UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * POST /api/auth/register
   * নতুন ইউজার রেজিস্ট্রেশন
   */
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authService.register(registerDto);
    return {
      success: true,
      message: 'রেজিস্ট্রেশন সফল হয়েছে',
      data: result,
    };
  }

  /**
   * POST /api/auth/login
   * ইউজার লগইন
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.login(loginDto);
    return {
      success: true,
      message: 'লগইন সফল হয়েছে',
      data: result,
    };
  }
}