import { IsDateString, IsIn, IsOptional } from 'class-validator';
import { VisaStatus } from '../../../generated/prisma/client';

const VISA_STATUSES: VisaStatus[] = [
  'NOT_STARTED',
  'APPLICATION_SUBMITTED',
  'APPOINTMENT_SCHEDULED',
  'APPROVED',
  'REJECTED',
];

// Visa-Antrag bei der Botschaft Manila (Stufe 3,
// 05-meta-spec-recruitment-process.md Abschnitt 5).
export class UpdateVisaDto {
  @IsIn(VISA_STATUSES)
  status!: VisaStatus;

  @IsOptional()
  @IsDateString()
  submittedAt?: string;

  @IsOptional()
  @IsDateString()
  confirmedAt?: string;
}
