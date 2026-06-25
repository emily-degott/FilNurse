import {
  CaseStatus,
  DocumentStatus,
  DocumentType,
  GermanFederalState,
  InvoiceStatus,
  MatchStatus,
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

// Operator-Übersicht (RA-8042-Pivot): Kliniken- und Case-Tab im Operator-
// Dashboard zeigen nur Stammdaten, keine NurseProfile-Felder.
export interface HospitalListItem {
  id: string;
  name: string;
  city: string | null;
  federalState: GermanFederalState | null;
  agencyId: string | null;
  adminUserId: string;
  createdAt: string;
}

export interface OperatorCaseItem {
  id: string;
  candidateName: string;
  status: CaseStatus;
  agencyId: string | null;
  createdAt: string;
  updatedAt: string;
}

// Plattformweite Rechnungsübersicht (Schritt 2/3, Operator-Tab
// "Rechnungen") — reine CRM-Ablage, kein Payment-Provider-Flow.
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

// Plattformweite Match-Übersicht (Schritt 4, Operator-Tab "Matches") — anders
// als der Hospital-Endpoint darf der Operator hier echte Kandidatennamen
// sehen (interne Rolle, kein RA-8042-Adressat).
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

// Token-Impersonation (kein Proxy-Layer): das Token trägt die Claims des
// Ziel-Users und wird mit demselben JWT_SECRET signiert, daher akzeptieren
// alle bestehenden Guards es automatisch.
export interface ImpersonationResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
    agencyId: string | null;
  };
}
