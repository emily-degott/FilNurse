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

// Pflegekraft-CRM (RA-8042-Pivot): die Agentur verwaltet Kandidaten als
// reine CRM-Datensätze, niemals als eigene User-Accounts.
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
// Werte spiegeln 1:1 das DocumentType-Enum in apps/api/prisma/schema.prisma
// (snake_case) — kein gemeinsames Shared-Types-Package, siehe CLAUDE.md.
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
  | 'apostille_translations'
  | 'recognition_application_confirmation'
  | 'employment_contract'
  | 'visa_application_confirmation'
  | 'health_insurance_proof'
  | 'housing_proof'
  | 'other';
export type DocumentStatus = 'pending_review' | 'accepted' | 'rejected' | 'resubmitted';

// Dokument-Tracking v2 — Verfahrensstatus getrennt vom fachlichen
// RecognitionStatus-Ergebnis oben.
export type RecognitionApplicationStatus =
  | 'NOT_STARTED'
  | 'APPLICATION_SUBMITTED'
  | 'CONFIRMATION_RECEIVED'
  | 'APPROVED'
  | 'REJECTED';
export type VisaStatus =
  | 'NOT_STARTED'
  | 'APPLICATION_SUBMITTED'
  | 'APPOINTMENT_SCHEDULED'
  | 'APPROVED'
  | 'REJECTED';

export interface CandidateCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

export interface CandidateDocument {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl: string;
  issuedAt: string | null;
  expiresAt: string | null;
  notes: string | null;
  rejectionReason: string | null;
}

export interface Candidate {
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
  recognitionApplicationStatus: RecognitionApplicationStatus;
  recognitionSubmittedAt: string | null;
  recognitionConfirmedAt: string | null;
  visaStatus: VisaStatus;
  visaSubmittedAt: string | null;
  visaConfirmedAt: string | null;
  preferredRegion: string | null;
  availableFrom: string | null;
  completeness: CandidateCompleteness;
  caseStatus: CaseStatus | null;
  documents: CandidateDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCandidateInput {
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

export type UpdateCandidateInput = Partial<CreateCandidateInput>;

export async function createCandidate(input: CreateCandidateInput): Promise<Candidate> {
  const { data } = await apiClient.post<Candidate>('/agency/candidates', input);
  return data;
}

export async function listCandidates(): Promise<Candidate[]> {
  const { data } = await apiClient.get<Candidate[]>('/agency/candidates');
  return data;
}

export async function getCandidate(id: string): Promise<Candidate> {
  const { data } = await apiClient.get<Candidate>(`/agency/candidates/${id}`);
  return data;
}

export async function updateCandidate(
  id: string,
  input: UpdateCandidateInput,
): Promise<Candidate> {
  const { data } = await apiClient.patch<Candidate>(`/agency/candidates/${id}`, input);
  return data;
}

export async function deleteCandidate(id: string): Promise<void> {
  await apiClient.delete(`/agency/candidates/${id}`);
}

export interface AddCandidateDocumentInput {
  type: DocumentType;
  fileUrl: string;
  issuedAt?: string;
  expiresAt?: string;
  notes?: string;
}

export async function addCandidateDocument(
  candidateId: string,
  input: AddCandidateDocumentInput,
): Promise<CandidateDocument> {
  const { data } = await apiClient.post<CandidateDocument>(
    `/agency/candidates/${candidateId}/documents`,
    input,
  );
  return data;
}

// Dokument-Tracking v2 (05-meta-spec-recruitment-process.md Abschnitt 5).
export type DocumentWarningStatus = 'ok' | 'expiring_soon' | 'expired' | 'missing';

export interface DocumentWarning {
  documentId: string | null;
  type: DocumentType;
  status: DocumentWarningStatus;
  daysRemaining: number | null;
}

export interface StageProgress {
  complete: boolean;
  missing: DocumentType[];
  warnings: DocumentWarning[];
}

export interface LockedStageProgress {
  complete: boolean;
  missing: DocumentType[];
  locked: boolean;
}

export interface CandidateStageProgress {
  stage1: StageProgress;
  stage2: LockedStageProgress;
  stage3: LockedStageProgress;
  overallPercent: number;
  languageLevelOk: boolean;
}

export async function getCandidateStageProgress(
  candidateId: string,
): Promise<CandidateStageProgress> {
  const { data } = await apiClient.get<CandidateStageProgress>(
    `/agency/candidates/${candidateId}/stage-progress`,
  );
  return data;
}

export interface UpdateRecognitionInput {
  status: RecognitionApplicationStatus;
  submittedAt?: string;
  confirmedAt?: string;
}

export async function updateCandidateRecognition(
  candidateId: string,
  input: UpdateRecognitionInput,
): Promise<Candidate> {
  const { data } = await apiClient.patch<Candidate>(
    `/agency/candidates/${candidateId}/recognition`,
    input,
  );
  return data;
}

export interface UpdateVisaInput {
  status: VisaStatus;
  submittedAt?: string;
  confirmedAt?: string;
}

export async function updateCandidateVisa(
  candidateId: string,
  input: UpdateVisaInput,
): Promise<Candidate> {
  const { data } = await apiClient.patch<Candidate>(`/agency/candidates/${candidateId}/visa`, input);
  return data;
}

export async function updateCandidateLanguage(
  candidateId: string,
  languageLevel: LanguageLevel,
): Promise<Candidate> {
  const { data } = await apiClient.patch<Candidate>(`/agency/candidates/${candidateId}/language`, {
    languageLevel,
  });
  return data;
}

export interface AgencyCase {
  id: string;
  nurseProfileId: string;
  candidateName: string;
  status: CaseStatus;
  createdAt: string;
  updatedAt: string;
}

export async function listCases(): Promise<AgencyCase[]> {
  const { data } = await apiClient.get<AgencyCase[]>('/agency/cases');
  return data;
}

export async function createCase(nurseProfileId: string): Promise<AgencyCase> {
  const { data } = await apiClient.post<AgencyCase>('/agency/cases', { nurseProfileId });
  return data;
}

export async function updateCaseStatus(id: string, status: CaseStatus): Promise<AgencyCase> {
  const { data } = await apiClient.patch<AgencyCase>(`/agency/cases/${id}`, { status });
  return data;
}

export interface AgencyProfileCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

export interface AgencyProfile {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  dmwLicenseNumber: string | null;
  dmwLicenseExpiry: string | null;
  address: string | null;
  city: string | null;
  website: string | null;
  description: string | null;
  specializations: string[];
  foundedYear: number | null;
  teamSize: number | null;
  completeness: AgencyProfileCompleteness;
}

export interface UpdateAgencyProfileInput {
  dmwLicenseNumber?: string;
  dmwLicenseExpiry?: string;
  address?: string;
  city?: string;
  website?: string;
  description?: string;
  specializations?: string[];
  foundedYear?: number;
  teamSize?: number;
}

export async function getAgencyProfile(): Promise<AgencyProfile> {
  const { data } = await apiClient.get<AgencyProfile>('/agency/profile');
  return data;
}

export async function updateAgencyProfile(
  input: UpdateAgencyProfileInput,
): Promise<AgencyProfile> {
  const { data } = await apiClient.patch<AgencyProfile>('/agency/profile', input);
  return data;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface Invoice {
  id: string;
  agencyId: string;
  hospitalId: string | null;
  hospitalName: string | null;
  caseId: string | null;
  number: string;
  status: InvoiceStatus;
  amountEur: string;
  dueDate: string | null;
  paidAt: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceInput {
  hospitalId?: string;
  caseId?: string;
  amountEur: number;
  dueDate?: string;
  description?: string;
}

export async function listInvoices(): Promise<Invoice[]> {
  const { data } = await apiClient.get<Invoice[]>('/agency/invoices');
  return data;
}

export async function createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
  const { data } = await apiClient.post<Invoice>('/agency/invoices', input);
  return data;
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
  const { data } = await apiClient.patch<Invoice>(`/agency/invoices/${id}`, { status });
  return data;
}

export type RelationStatus = 'pending' | 'active' | 'paused' | 'ended';

export interface AgencyHospitalRelation {
  id: string;
  hospitalProfileId: string;
  hospitalName: string;
  status: RelationStatus;
  startDate: string | null;
  createdAt: string;
}

export async function listAgencyRelations(): Promise<AgencyHospitalRelation[]> {
  const { data } = await apiClient.get<AgencyHospitalRelation[]>('/agency/relations');
  return data;
}

export type InquiryUrgency = 'low' | 'medium' | 'high';
export type InquiryStatus = 'open' | 'acknowledged' | 'declined' | 'converted';

export interface AgencyInquiry {
  id: string;
  hospitalProfileId: string;
  hospitalName: string;
  message: string;
  specialty: string | null;
  urgency: InquiryUrgency;
  status: InquiryStatus;
  createdAt: string;
}

export async function listAgencyInquiries(): Promise<AgencyInquiry[]> {
  const { data } = await apiClient.get<AgencyInquiry[]>('/agency/inquiries');
  return data;
}

export type MatchStatus =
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

export interface AgencyMatch {
  id: string;
  caseId: string;
  hospitalProfileId: string;
  hospitalName: string;
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}

export async function proposeMatch(caseId: string, hospitalProfileId: string): Promise<AgencyMatch> {
  const { data } = await apiClient.post<AgencyMatch>(`/agency/cases/${caseId}/matches`, {
    hospitalProfileId,
  });
  return data;
}

export async function listMatchesForCase(caseId: string): Promise<AgencyMatch[]> {
  const { data } = await apiClient.get<AgencyMatch[]>(`/agency/cases/${caseId}/matches`);
  return data;
}

export async function withdrawMatch(caseId: string, matchId: string): Promise<AgencyMatch> {
  const { data } = await apiClient.delete<AgencyMatch>(`/agency/cases/${caseId}/matches/${matchId}`);
  return data;
}

export async function updateAgencyInquiry(
  id: string,
  status: InquiryStatus,
): Promise<AgencyInquiry> {
  const { data } = await apiClient.patch<AgencyInquiry>(`/agency/inquiries/${id}`, { status });
  return data;
}
