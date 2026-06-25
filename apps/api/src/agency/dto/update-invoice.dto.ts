import { IsIn } from 'class-validator';
import { InvoiceStatus } from '../../../generated/prisma/client';

const INVOICE_STATUSES: InvoiceStatus[] = [
  'draft',
  'sent',
  'paid',
  'overdue',
  'cancelled',
];

export class UpdateInvoiceDto {
  @IsIn(INVOICE_STATUSES)
  status!: InvoiceStatus;
}
