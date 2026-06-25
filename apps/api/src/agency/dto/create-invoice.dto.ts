import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

// Rechnung als CRM-Beleg (kein Payment-Provider-Flow, siehe
// InvoiceStatus-Kommentar in schema.prisma) — hospitalId/caseId optional,
// damit auch allgemeine Belege ohne konkrete Zuordnung angelegt werden
// können.
export class CreateInvoiceDto {
  @IsOptional()
  @IsString()
  hospitalId?: string;

  @IsOptional()
  @IsString()
  caseId?: string;

  @IsNumber()
  @Min(0)
  amountEur!: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
