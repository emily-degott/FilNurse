import { IsIn } from 'class-validator';
import { InquiryStatus } from '../../../generated/prisma/client';

const INQUIRY_STATUSES: InquiryStatus[] = [
  'open',
  'acknowledged',
  'declined',
  'converted',
];

// Agentur beantwortet eine eingehende Klinik-Anfrage. "converted" legt
// (idempotent) eine aktive AgencyHospitalRelation an — siehe
// AgencyService.updateInquiry.
export class UpdateInquiryDto {
  @IsIn(INQUIRY_STATUSES)
  status!: InquiryStatus;
}
