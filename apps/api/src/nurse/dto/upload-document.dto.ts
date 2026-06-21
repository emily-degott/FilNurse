import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { DocumentType } from '../../../generated/prisma/client';

export class UploadDocumentDto {
  @IsEnum(DocumentType)
  type!: DocumentType;

  // v1: client uploads to storage first and passes the resulting URL.
  // Direct multipart upload handling is a later implementation detail.
  @IsString()
  fileUrl!: string;

  // Optional: not every document type has a meaningful expiry (e.g. resume).
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
