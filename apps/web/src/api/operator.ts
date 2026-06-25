import { apiClient } from './client';
import type { DocumentStatus, DocumentType } from './agency';

export type UserRole = 'HOSPITAL_ADMIN' | 'OPERATOR' | 'AGENCY_ADMIN';
export type UserStatus = 'active' | 'suspended' | 'deleted';

export interface InactiveUserItem {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActiveAt: string | null;
  createdAt: string;
}

export async function getInactiveUsers(days?: number): Promise<InactiveUserItem[]> {
  const { data } = await apiClient.get<InactiveUserItem[]>('/operator/users/inactive', {
    params: days !== undefined ? { days } : undefined,
  });
  return data;
}

export async function updateUserStatus(
  userId: string,
  status: UserStatus,
  reason?: string,
): Promise<void> {
  await apiClient.patch(`/operator/users/${userId}/status`, { status, reason });
}

export type AgencyStatus = 'trial' | 'active' | 'suspended';

export interface AgencyItem {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  plan: string | null;
  adminUserId: string | null;
  createdAt: string;
}

export interface CreateAgencyInput {
  name: string;
  country: string;
  adminEmail: string;
  adminPassword: string;
}

export async function listAgencies(): Promise<AgencyItem[]> {
  const { data } = await apiClient.get<AgencyItem[]>('/operator/agencies');
  return data;
}

export async function createAgency(input: CreateAgencyInput): Promise<AgencyItem> {
  const { data } = await apiClient.post<AgencyItem>('/agency', input);
  return data;
}

export async function updateAgencyStatus(
  agencyId: string,
  status: AgencyStatus,
): Promise<AgencyItem> {
  const { data } = await apiClient.patch<AgencyItem>(`/operator/agencies/${agencyId}/status`, {
    status,
  });
  return data;
}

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

export interface HospitalListItem {
  id: string;
  name: string;
  city: string | null;
  federalState: GermanFederalState | null;
  agencyId: string | null;
  adminUserId: string;
  createdAt: string;
}

export async function listHospitals(): Promise<HospitalListItem[]> {
  const { data } = await apiClient.get<HospitalListItem[]>('/operator/hospitals');
  return data;
}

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

export interface OperatorCaseItem {
  id: string;
  candidateName: string;
  status: CaseStatus;
  agencyId: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function listOperatorCases(): Promise<OperatorCaseItem[]> {
  const { data } = await apiClient.get<OperatorCaseItem[]>('/operator/cases');
  return data;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface OperatorInvoiceItem {
  id: string;
  agencyId: string;
  agencyName: string;
  hospitalName: string | null;
  number: string;
  status: InvoiceStatus;
  amountEur: string;
  dueDate: string | null;
  createdAt: string;
}

export async function listOperatorInvoices(): Promise<OperatorInvoiceItem[]> {
  const { data } = await apiClient.get<OperatorInvoiceItem[]>('/operator/invoices');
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

export interface OperatorMatchItem {
  id: string;
  caseId: string;
  candidateName: string;
  caseStatus: CaseStatus;
  agencyId: string | null;
  agencyName: string | null;
  hospitalName: string;
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}

export async function listOperatorMatches(): Promise<OperatorMatchItem[]> {
  const { data } = await apiClient.get<OperatorMatchItem[]>('/operator/matches');
  return data;
}

export async function updateOperatorMatchStatus(
  matchId: string,
  status: 'accepted' | 'rejected',
): Promise<OperatorMatchItem> {
  const { data } = await apiClient.patch<OperatorMatchItem>(`/operator/matches/${matchId}`, {
    status,
  });
  return data;
}

export interface ImpersonationResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
    agencyId: string | null;
  };
}

export async function impersonateUser(userId: string): Promise<ImpersonationResponse> {
  const { data } = await apiClient.post<ImpersonationResponse>(
    `/operator/impersonate/${userId}`,
  );
  return data;
}

// Review-Queue (UX-Spec 2.3): eingereichte Dokumente, die der Operator vor
// `visible_to_hospitals` prüft (siehe operator.service.ts getReviewQueue).
export interface ReviewQueueItem {
  documentId: string;
  caseId: string;
  nurseFullName: string;
  documentType: DocumentType;
  status: DocumentStatus;
  submittedAt: string;
}

export async function getReviewQueue(): Promise<ReviewQueueItem[]> {
  const { data } = await apiClient.get<ReviewQueueItem[]>('/operator/review-queue');
  return data;
}

export interface DocumentReviewResponse {
  documentId: string;
  status: DocumentStatus;
  rejectionReason: string | null;
}

export async function reviewDocument(
  documentId: string,
  status: 'accepted' | 'rejected',
  rejectionReason?: string,
): Promise<DocumentReviewResponse> {
  const { data } = await apiClient.patch<DocumentReviewResponse>(
    `/operator/documents/${documentId}/review`,
    { status, rejectionReason },
  );
  return data;
}

// Phase 2 (Folge-Iteration): Backend-Endpoint existiert (Override-Status-Wechsel +
// Audit-Log), aber das Operator-Dashboard hat noch keine Case-Detailansicht, in der ein
// manueller Statuswechsel oder eine Audit-Log-Anzeige sinnvoll wäre (die aktuelle
// "Cases"-Tab zeigt nur eine Liste). Client-Funktionen bewusst schon bereitgestellt, damit
// die Case-Detailseite sie direkt nutzen kann, sobald sie gebaut wird.
export async function updateOperatorCaseStatus(
  caseId: string,
  status: CaseStatus,
  note?: string,
): Promise<{ caseId: string; status: CaseStatus; updatedAt: string }> {
  const { data } = await apiClient.patch<{ caseId: string; status: CaseStatus; updatedAt: string }>(
    `/operator/cases/${caseId}/status`,
    { status, note },
  );
  return data;
}

export interface AuditLogEntry {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  actorId: string | null;
  note: string | null;
  createdAt: string;
}

export async function getCaseAuditLog(caseId: string): Promise<AuditLogEntry[]> {
  const { data } = await apiClient.get<AuditLogEntry[]>(`/operator/cases/${caseId}/audit-log`);
  return data;
}
