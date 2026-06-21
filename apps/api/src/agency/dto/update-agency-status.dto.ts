import { IsIn } from 'class-validator';
import { AgencyStatus } from '../../../generated/prisma/client';

const AGENCY_STATUSES: AgencyStatus[] = ['trial', 'active', 'suspended'];

export class UpdateAgencyStatusDto {
  @IsIn(AGENCY_STATUSES)
  status!: AgencyStatus;
}
