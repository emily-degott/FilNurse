import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';
import { DocumentType } from '../../../generated/prisma/client';

const DOCUMENT_TYPES: DocumentType[] = [
  'passport',
  'prc_license',
  'degree_certificate',
  'transcript_of_records',
  'nbi_clearance',
  'nursing_board_certificate',
  'medical_fitness_certificate',
  'language_certificate',
  'birth_certificate',
  'resume',
  'professional_license',
  'apostille_translations',
  'recognition_application_confirmation',
  'employment_contract',
  'visa_application_confirmation',
  'health_insurance_proof',
  'housing_proof',
  'other',
];

export class UploadCandidateDocumentDto {
  @IsIn(DOCUMENT_TYPES)
  type!: DocumentType;

  @IsString()
  fileUrl!: string;

  @IsOptional()
  @IsDateString()
  issuedAt?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
