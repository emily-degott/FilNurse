import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

// Filter gemäß UX-Spec 2.2 (Qualifikation, Erfahrung, Sprachlevel,
// Verfügbarkeit, Fachbereich). Nur Cases mit Status >= visible_to_hospitals
// dürfen das Ergebnis betreten (Datenschutz-Gate, Backend-Spec Abschnitt 4) —
// wird in der Service-Implementierung erzwungen, nicht hier.
export class CandidateFilterDto {
  @IsOptional()
  @IsString()
  qualification?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minYearsExperience?: number;

  @IsOptional()
  @IsString()
  languageLevel?: string;

  @IsOptional()
  @IsString()
  preferredRegion?: string;
}
