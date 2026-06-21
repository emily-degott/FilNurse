import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateRequirementDto {
  @IsString()
  specialty!: string;

  @IsDateString()
  startDate!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationMonths?: number;

  // v1: freier Text statt strukturierter Qualifikations-Tags (kein
  // gemeinsames Such-/Filter-Modell mit NurseProfile.qualification nötig,
  // solange Matching noch nicht existiert — siehe CLAUDE.md "Monorepo ohne
  // Shared-Package").
  @IsOptional()
  @IsString()
  desiredQualifications?: string;
}
