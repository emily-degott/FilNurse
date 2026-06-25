import { IsDateString, IsIn, IsOptional } from 'class-validator';
import { RecognitionApplicationStatus } from '../../../generated/prisma/client';

const RECOGNITION_APPLICATION_STATUSES: RecognitionApplicationStatus[] = [
  'NOT_STARTED',
  'APPLICATION_SUBMITTED',
  'CONFIRMATION_RECEIVED',
  'APPROVED',
  'REJECTED',
];

// Verfahrensstatus des Antrags bei der Anerkennungsbehörde (Stufe 2,
// 05-meta-spec-recruitment-process.md Abschnitt 5) — getrennt vom
// fachlichen RecognitionStatus-Ergebnis auf UpdateCandidateDto.
export class UpdateRecognitionDto {
  @IsIn(RECOGNITION_APPLICATION_STATUSES)
  status!: RecognitionApplicationStatus;

  @IsOptional()
  @IsDateString()
  submittedAt?: string;

  @IsOptional()
  @IsDateString()
  confirmedAt?: string;
}
