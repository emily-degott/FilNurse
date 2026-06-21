import { apiClient } from './client';

export type AgencyStatus = 'trial' | 'active' | 'suspended';

export interface AgencyOverview {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  plan: string | null;
  createdAt: string;
  activeNurseCount: number;
  openCaseCount: number;
  connectedHospitalCount: number;
}

export async function getAgency(id: string): Promise<AgencyOverview> {
  const { data } = await apiClient.get<AgencyOverview>(`/agency/${id}`);
  return data;
}
