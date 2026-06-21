import { apiClient } from './client';

export type DocumentType =
  | 'passport'
  | 'prc_license'
  | 'degree_certificate'
  | 'transcript_of_records'
  | 'nbi_clearance'
  | 'nursing_board_certificate'
  | 'medical_fitness_certificate'
  | 'language_certificate'
  | 'birth_certificate'
  | 'resume'
  | 'professional_license'
  | 'other';

export type DocumentStatus = 'pending_review' | 'accepted' | 'rejected' | 'resubmitted';

export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LanguageCertificateType = 'GOETHE' | 'TELC' | 'OESD' | 'OTHER';

export type RecognitionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'PARTIAL' | 'FULL';

export type AdaptationMeasureRequired = 'UNKNOWN' | 'NONE' | 'ADAPTATION_COURSE' | 'EXAM';

export type CaseStatus =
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

export interface ProfileCompleteness {
  percent: number;
  missingFields: string[];
}

export interface NurseProfile {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  nationality: string | null;
  phoneNumber: string | null;
  passportNumber: string | null;
  passportExpiryDate: string | null;
  prcLicenseNumber: string | null;
  prcLicenseExpiryDate: string | null;
  qualification: string | null;
  specialization: string | null;
  yearsExperience: number | null;
  languageLevel: LanguageLevel | null;
  languageCertificateType: LanguageCertificateType | null;
  recognitionStatus: RecognitionStatus;
  adaptationMeasureRequired: AdaptationMeasureRequired;
  preferredRegion: string | null;
  availableFrom: string | null;
  completeness: ProfileCompleteness;
}

export interface UpdateNurseProfileInput {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  nationality?: string;
  phoneNumber?: string;
  passportNumber?: string;
  passportExpiryDate?: string;
  prcLicenseNumber?: string;
  prcLicenseExpiryDate?: string;
  qualification?: string;
  specialization?: string;
  yearsExperience?: number;
  languageLevel?: LanguageLevel;
  languageCertificateType?: LanguageCertificateType;
  recognitionStatus?: RecognitionStatus;
  adaptationMeasureRequired?: AdaptationMeasureRequired;
  preferredRegion?: string;
  availableFrom?: string;
}

export interface NurseDocument {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl: string;
  expiresAt: string | null;
  rejectionReason: string | null;
}

export interface UploadDocumentInput {
  type: DocumentType;
  fileUrl: string;
  expiresAt?: string;
}

export interface CaseStatusResponse {
  caseId: string;
  status: CaseStatus;
  updatedAt: string;
}

export async function getNurseProfile(): Promise<NurseProfile> {
  const { data } = await apiClient.get<NurseProfile>('/nurse/profile');
  return data;
}

export async function updateNurseProfile(
  input: UpdateNurseProfileInput,
): Promise<NurseProfile> {
  const { data } = await apiClient.patch<NurseProfile>('/nurse/profile', input);
  return data;
}

export async function uploadNurseDocument(
  input: UploadDocumentInput,
): Promise<NurseDocument> {
  const { data } = await apiClient.post<NurseDocument>('/nurse/documents', input);
  return data;
}

export async function getNurseCaseStatus(): Promise<CaseStatusResponse> {
  const { data } = await apiClient.get<CaseStatusResponse>('/nurse/case/status');
  return data;
}
