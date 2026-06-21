import { AgencyStatus } from '../../../generated/prisma/client';

export interface AgencyResponse {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  plan: string | null;
  createdAt: string;
}

export interface AgencyOverviewResponse extends AgencyResponse {
  activeNurseCount: number;
  openCaseCount: number;
  connectedHospitalCount: number;
}
