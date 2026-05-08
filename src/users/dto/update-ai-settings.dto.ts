// src/users/dto/update-ai-settings.dto.ts
import { IsBoolean, IsNumber, Min, Max, IsOptional } from 'class-validator';

export class UpdateAISettingsDto {
  @IsBoolean({ message: 'aiModeEnabled অবশ্যই true বা false হতে হবে' })
  @IsOptional()
  aiModeEnabled?: boolean;

  @IsNumber({}, { message: 'aiReplyDelay একটি সংখ্যা হতে হবে' })
  @Min(5, { message: 'AI রিপ্লাই ডেলি কমপক্ষে ৫ সেকেন্ড হতে হবে' })
  @Max(120, { message: 'AI রিপ্লাই ডেলি সর্বোচ্চ ১২০ সেকেন্ড হতে পারে' })
  @IsOptional()
  aiReplyDelay?: number;
}