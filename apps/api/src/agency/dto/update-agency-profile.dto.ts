import {
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

// Agentur-Self-Service-Profilseite (Schritt 3 Profil-Bereich) — alle Felder
// optional, Upsert-Semantik wie beim bestehenden Hospital-Profil-Pattern.
export class UpdateAgencyProfileDto {
  @IsOptional()
  @IsString()
  dmwLicenseNumber?: string;

  @IsOptional()
  @IsDateString()
  dmwLicenseExpiry?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  website?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specializations?: string[];

  @IsOptional()
  @IsInt()
  @Min(1900)
  foundedYear?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  teamSize?: number;
}
