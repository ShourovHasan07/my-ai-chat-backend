
// src/users/users.controller.ts
import { Controller, Get, Patch, Body, UseGuards, Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from './user.entity';
import { UpdateStatusDto } from './dto/update-ai-settings.dto';
import { UpdateAISettingsDto } from './dto/update-ai-settings.dto';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private usersService: UsersService) {}

  /**
   * GET /api/users - সব ইউজার পাওয়া
   */
  @Get()
  async getAllUsers(@GetUser() currentUser: User) {
    const users = await this.usersService.findAllUsers(currentUser.id);
    return {
      success: true,
      data: users,
    };
  }

  /**
   * GET /api/users/me - বর্তমান ইউজারের তথ্য
   */
  @Get('me')
  async getMe(@GetUser() user: User) {
    return {
      success: true,
      data: user,
    };
  }

  /**
   * GET /api/users/:id - একটি নির্দিষ্ট ইউজার পাওয়া
   */
  @Get(':id')
  async getUserById(@Param('id') id: string) {
    const user = await this.usersService.findUserById(id);
    return {
      success: true,
      data: user,
    };
  }

  /**
   * PATCH /api/users/status - স্ট্যাটাস আপডেট (online/offline/busy/away)
   */
  @Patch('status')
  async updateStatus(@GetUser() user: User, @Body() updateStatusDto: UpdateStatusDto) {
    const updatedUser = await this.usersService.updateStatus(user.id, updateStatusDto);
    return {
      success: true,
      message: 'স্ট্যাটাস আপডেট হয়েছে',
      data: updatedUser,
    };
  }

  /**
   * PATCH /api/users/ai-settings - AI সেটিংস আপডেট
   */
  @Patch('ai-settings')
  async updateAISettings(@GetUser() user: User, @Body() settingsDto: UpdateAISettingsDto) {
    const updatedUser = await this.usersService.updateAISettings(user.id, settingsDto);
    return {
      success: true,
      message: 'AI সেটিংস আপডেট হয়েছে',
      data: updatedUser,
    };
  }
}