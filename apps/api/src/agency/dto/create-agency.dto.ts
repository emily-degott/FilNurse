import { IsEmail, IsString, MinLength } from 'class-validator';

// Operator legt die Agency und den ersten AGENCY_ADMIN-Account in einem
// Schritt an (07-meta-spec-saas-multitenancy.md Abschnitt 1.2, Schritt 3) —
// kein Self-Service-Signup im MVP.
export class CreateAgencyDto {
  @IsString()
  name!: string;

  @IsString()
  country!: string;

  @IsEmail()
  adminEmail!: string;

  @IsString()
  @MinLength(8)
  adminPassword!: string;
}
