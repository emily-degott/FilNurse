import {
  CaseStatus,
  DocumentStatus,
  DocumentType,
  UserRole,
  UserStatus,
} from '../../../generated/prisma/client';

// Eine Zeile in der Review-Queue (UX-Spec 2.3) — ein eingereichtes, noch
// nicht final geprüftes Dokument.
export interface ReviewQueueItem {
  documentId: string;
  caseId: string;
  nurseFullName: string;
  documentType: DocumentType;
  status: DocumentStatus;
  submittedAt: string;
}

export interface DocumentReviewResponse {
  documentId: string;
  status: DocumentStatus;
  rejectionReason: string | null;
}

export interface CaseStatusUpdateResponse {
  caseId: string;
  status: CaseStatus;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  fromStatus: string | null;
  toStatus: string;
  actorId: string | null;
  note: string | null;
  createdAt: string;
}

// Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.2/2.3).
export interface InactiveUserItem {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface UserStatusUpdateResponse {
  id: string;
  status: UserStatus;
  deletedAt: string | null;
}
