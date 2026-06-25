import { IsEmail, IsString, MinLength } from 'class-validator';

// RA-8042-Leitplanke (siehe CLAUDE.md Abschnitt "RA 8042 Compliance"): nur
// Kliniken dürfen sich selbst registrieren. AGENCY_ADMIN-Accounts werden
// ausschließlich vom Operator angelegt (agency.service.ts: createAgency),
// OPERATOR-Accounts nur per Seed-Skript — daher kein `role`-Feld hier.
export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}
