import { IsEnum, IsOptional, IsString } from 'class-validator';
import { DocumentStatus } from '../../../generated/prisma/client';

export class ReviewDocumentDto {
  @IsEnum(DocumentStatus)
  status!: DocumentStatus;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}
