import { IsIn, IsOptional, IsString } from 'class-validator';
import { InquiryUrgency } from '../../../generated/prisma/client';

const URGENCIES: InquiryUrgency[] = ['low', 'medium', 'high'];

// Klinik kontaktiert eine Agentur über das Verzeichnis (RA-8042-konform:
// niemals eine Pflegekraft direkt, siehe Hospital-Modul-Leitplanke).
export class CreateHospitalInquiryDto {
  @IsString()
  agencyId!: string;

  @IsString()
  message!: string;

  @IsOptional()
  @IsString()
  specialty?: string;

  @IsOptional()
  @IsIn(URGENCIES)
  urgency?: InquiryUrgency;
}
