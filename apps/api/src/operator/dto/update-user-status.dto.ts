import { IsEnum, IsOptional, IsString } from 'class-validator';
import { UserStatus } from '../../../generated/prisma/client';

export class UpdateUserStatusDto {
  @IsEnum(UserStatus)
  status!: UserStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}
