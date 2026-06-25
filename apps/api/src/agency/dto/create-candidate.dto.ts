import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  AdaptationMeasureRequired,
  LanguageCertificateType,
  LanguageLevel,
  RecognitionStatus,
} from '../../../generated/prisma/client';

const LANGUAGE_LEVELS: LanguageLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LANGUAGE_CERTIFICATE_TYPES: LanguageCertificateType[] = [
  'GOETHE',
  'TELC',
  'OESD',
  'OTHER',
];
const RECOGNITION_STATUSES: RecognitionStatus[] = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'PARTIAL',
  'FULL',
];
const ADAPTATION_MEASURES: AdaptationMeasureRequired[] = [
  'UNKNOWN',
  'NONE',
  'ADAPTATION_COURSE',
  'EXAM',
];

// Agency legt einen Kandidaten als reinen CRM-Eintrag an (RA-8042-Pivot) —
// kein User-Account, Feldset wie 05-meta-spec-recruitment-process.md
// Abschnitt 5.1.
export class CreateCandidateDto {
  @IsString()
  firstName!: string;

  @IsString()
  lastName!: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  nationality?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  passportNumber?: string;

  @IsOptional()
  @IsDateString()
  passportExpiryDate?: string;

  @IsOptional()
  @IsString()
  prcLicenseNumber?: string;

  @IsOptional()
  @IsDateString()
  prcLicenseExpiryDate?: string;

  @IsOptional()
  @IsString()
  qualification?: string;

  @IsOptional()
  @IsString()
  specialization?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @IsOptional()
  @IsIn(LANGUAGE_LEVELS)
  languageLevel?: LanguageLevel;

  @IsOptional()
  @IsIn(LANGUAGE_CERTIFICATE_TYPES)
  languageCertificateType?: LanguageCertificateType;

  @IsOptional()
  @IsIn(RECOGNITION_STATUSES)
  recognitionStatus?: RecognitionStatus;

  @IsOptional()
  @IsIn(ADAPTATION_MEASURES)
  adaptationMeasureRequired?: AdaptationMeasureRequired;

  @IsOptional()
  @IsString()
  preferredRegion?: string;

  @IsOptional()
  @IsDateString()
  availableFrom?: string;
}
