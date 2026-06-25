import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  ClinicType,
  GermanFederalState,
} from '../../../generated/prisma/client';

export class UpdateHospitalProfileDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsEnum(ClinicType)
  clinicType?: ClinicType;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsEnum(GermanFederalState)
  federalState?: GermanFederalState;

  @IsOptional()
  @IsString()
  contactName?: string;

  @IsOptional()
  @IsString()
  contactPersonRole?: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  bedCount?: number;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  departmentTypes?: string[];

  @IsOptional()
  @IsBoolean()
  offersLanguageSupport?: boolean;

  @IsOptional()
  @IsBoolean()
  offersAdaptationProgram?: boolean;

  @IsOptional()
  @IsBoolean()
  coversRelocationCosts?: boolean;
}
