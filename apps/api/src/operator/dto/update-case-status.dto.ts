import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CaseStatus } from '../../../generated/prisma/client';

export class UpdateCaseStatusDto {
  @IsEnum(CaseStatus)
  status!: CaseStatus;

  @IsOptional()
  @IsString()
  note?: string;
}
