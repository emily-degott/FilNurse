import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UploadService } from './upload.service';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';

interface CreateUploadUrlResponse {
  uploadUrl: string;
  fileUrl: string;
}

// Kein RolesGuard: Agentur lädt Kandidaten-Dokumente hoch, Operator ggf.
// ebenfalls (Review-Korrekturen) — alle eingeloggten Rollen dürfen eine
// Presigned-URL anfordern, der eigentliche Dokument-Bezug (Owner-Check) sitzt
// beim Anlegen des Document-Datensatzes in agency.service.ts.
@UseGuards(JwtAuthGuard)
@Controller()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('upload-url')
  async createUploadUrl(
    @Body() dto: CreateUploadUrlDto,
  ): Promise<CreateUploadUrlResponse> {
    const ext = dto.filename.split('.').pop()?.toLowerCase() ?? 'bin';
    const key = `documents/${randomUUID()}.${ext}`;
    const uploadUrl = await this.uploadService.createPresignedUploadUrl(
      key,
      dto.contentType,
    );
    const fileUrl = this.uploadService.buildPublicUrl(key);
    return { uploadUrl, fileUrl };
  }
}
