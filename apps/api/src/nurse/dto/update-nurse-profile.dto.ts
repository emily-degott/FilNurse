import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Min,
} from 'class-validator';
import {
  AdaptationMeasureRequired,
  LanguageCertificateType,
  LanguageLevel,
  RecognitionStatus,
} from '../../../generated/prisma/client';

export class UpdateNurseProfileDto {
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
  @IsPhoneNumber()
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
  @IsEnum(LanguageLevel)
  languageLevel?: LanguageLevel;

  @IsOptional()
  @IsEnum(LanguageCertificateType)
  languageCertificateType?: LanguageCertificateType;

  @IsOptional()
  @IsEnum(RecognitionStatus)
  recognitionStatus?: RecognitionStatus;

  @IsOptional()
  @IsEnum(AdaptationMeasureRequired)
  adaptationMeasureRequired?: AdaptationMeasureRequired;

  @IsOptional()
  @IsString()
  preferredRegion?: string;

  @IsOptional()
  @IsDateString()
  availableFrom?: string;
}
