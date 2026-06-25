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

export type ClinicType =
  | 'ALLGEMEINKRANKENHAUS'
  | 'UNIVERSITAETSKLINIK'
  | 'FACHKLINIK'
  | 'REHABILITATIONSKLINIK'
  | 'PFLEGEHEIM'
  | 'AMBULANTE_EINRICHTUNG';

export interface HospitalProfile {
  id: string;
  name: string;
  clinicType: ClinicType | null;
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
  clinicType?: ClinicType;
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

// RA-8042-Leitplanke: dieser Typ darf niemals NurseProfile-Felder enthalten.
// candidateCount ist eine aggregierte Zahl, kein Profilelement.
export type AgencyStatus = 'trial' | 'active' | 'suspended';

export interface AgencyDirectoryItem {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  specializations: string[];
  teamSize: number | null;
  candidateCount: number;
}

export async function listAgencyDirectory(): Promise<AgencyDirectoryItem[]> {
  const { data } = await apiClient.get<AgencyDirectoryItem[]>('/hospital/agencies');
  return data;
}

export type InquiryUrgency = 'low' | 'medium' | 'high';
export type InquiryStatus = 'open' | 'acknowledged' | 'declined' | 'converted';

export interface SentHospitalInquiry {
  id: string;
  agencyId: string;
  agencyName: string;
  message: string;
  specialty: string | null;
  urgency: InquiryUrgency;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHospitalInquiryInput {
  agencyId: string;
  message: string;
  specialty?: string;
  urgency?: InquiryUrgency;
}

export async function createHospitalInquiry(
  input: CreateHospitalInquiryInput,
): Promise<SentHospitalInquiry> {
  const { data } = await apiClient.post<SentHospitalInquiry>('/hospital/inquiries', input);
  return data;
}

export async function listHospitalInquiries(): Promise<SentHospitalInquiry[]> {
  const { data } = await apiClient.get<SentHospitalInquiry[]>('/hospital/inquiries');
  return data;
}

export type RelationStatus = 'pending' | 'active' | 'paused' | 'ended';

export interface HospitalRelation {
  id: string;
  agencyId: string;
  agencyName: string;
  status: RelationStatus;
  startDate: string | null;
  createdAt: string;
}

export async function listHospitalRelations(): Promise<HospitalRelation[]> {
  const { data } = await apiClient.get<HospitalRelation[]>('/hospital/relations');
  return data;
}

export type HospitalCaseStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'visible_to_hospitals'
  | 'matched'
  | 'placed'
  | 'withdrawn'
  | 'rejected';

export type HospitalMatchStatus =
  | 'proposed'
  | 'interested'
  | 'interview_requested'
  | 'interview_scheduled'
  | 'interview_done'
  | 'offer_made'
  | 'accepted'
  | 'declined'
  | 'rejected'
  | 'withdrawn'
  | 'closed_other_match';

// RA-8042-konform: keine NurseProfile-Felder, candidateCount ist eine
// aggregierte Zahl (siehe API-Kommentar in hospital.types.ts).
export interface HospitalMatch {
  id: string;
  caseId: string;
  caseStatus: HospitalCaseStatus;
  agencyName: string;
  status: HospitalMatchStatus;
  candidateCount: number;
  createdAt: string;
}

export async function listHospitalMatches(): Promise<HospitalMatch[]> {
  const { data } = await apiClient.get<HospitalMatch[]>('/hospital/matches');
  return data;
}
