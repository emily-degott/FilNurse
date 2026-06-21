import axios from 'axios';
import { apiClient } from './client';

export type GermanFederalState =
  | 'BADEN_WUERTTEMBERG'
  | 'BAYERN'
  | 'BERLIN'
  | 'BRANDENBURG'
  | 'BREMEN'
  | 'HAMBURG'
  | 'HESSEN'
  | 'MECKLENBURG_VORPOMMERN'
  | 'NIEDERSACHSEN'
  | 'NORDRHEIN_WESTFALEN'
  | 'RHEINLAND_PFALZ'
  | 'SAARLAND'
  | 'SACHSEN'
  | 'SACHSEN_ANHALT'
  | 'SCHLESWIG_HOLSTEIN'
  | 'THUERINGEN';

export interface HospitalProfileCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

export interface HospitalProfile {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  federalState: GermanFederalState | null;
  contactName: string | null;
  contactPersonRole: string | null;
  contactPhone: string | null;
  bedCount: number | null;
  departmentTypes: string[];
  offersLanguageSupport: boolean | null;
  offersAdaptationProgram: boolean | null;
  coversRelocationCosts: boolean | null;
  completeness: HospitalProfileCompleteness;
}

export interface UpdateHospitalProfileInput {
  name: string;
  address?: string;
  city?: string;
  federalState?: GermanFederalState;
  contactName?: string;
  contactPersonRole?: string;
  contactPhone?: string;
  bedCount?: number;
  departmentTypes?: string[];
  offersLanguageSupport?: boolean;
  offersAdaptationProgram?: boolean;
  coversRelocationCosts?: boolean;
}

export async function getHospitalProfile(): Promise<HospitalProfile | null> {
  try {
    const { data } = await apiClient.get<HospitalProfile>('/hospital/profile');
    return data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function updateHospitalProfile(
  input: UpdateHospitalProfileInput,
): Promise<HospitalProfile> {
  const { data } = await apiClient.put<HospitalProfile>('/hospital/profile', input);
  return data;
}

export type RequirementStatus = 'open' | 'closed';

export interface HospitalRequirement {
  id: string;
  specialty: string;
  startDate: string;
  durationMonths: number | null;
  desiredQualifications: string | null;
  status: RequirementStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HospitalRequirementDetail extends HospitalRequirement {
  matchedCandidates: unknown[];
}

export interface CreateRequirementInput {
  specialty: string;
  startDate: string;
  durationMonths?: number;
  desiredQualifications?: string;
}

export type UpdateRequirementInput = Partial<CreateRequirementInput>;

export async function createRequirement(
  input: CreateRequirementInput,
): Promise<HospitalRequirement> {
  const { data } = await apiClient.post<HospitalRequirement>('/hospital/requirements', input);
  return data;
}

export async function listRequirements(): Promise<HospitalRequirement[]> {
  const { data } = await apiClient.get<HospitalRequirement[]>('/hospital/requirements');
  return data;
}

export async function getRequirement(id: string): Promise<HospitalRequirementDetail> {
  const { data } = await apiClient.get<HospitalRequirementDetail>(`/hospital/requirements/${id}`);
  return data;
}

export async function updateRequirement(
  id: string,
  input: UpdateRequirementInput,
): Promise<HospitalRequirement> {
  const { data } = await apiClient.patch<HospitalRequirement>(
    `/hospital/requirements/${id}`,
    input,
  );
  return data;
}

export async function closeRequirement(id: string): Promise<HospitalRequirement> {
  const { data } = await apiClient.delete<HospitalRequirement>(`/hospital/requirements/${id}`);
  return data;
}
