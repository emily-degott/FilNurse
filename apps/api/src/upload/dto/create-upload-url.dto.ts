import { IsIn, IsString } from 'class-validator';

const ALLOWED_CONTENT_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

export class CreateUploadUrlDto {
  @IsString()
  filename!: string;

  @IsIn(ALLOWED_CONTENT_TYPES)
  contentType!: string;
}
