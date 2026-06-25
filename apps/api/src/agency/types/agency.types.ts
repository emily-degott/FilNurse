import {
  AdaptationMeasureRequired,
  AgencyStatus,
  CaseStatus,
  DocumentStatus,
  DocumentType,
  InquiryStatus,
  InquiryUrgency,
  InvoiceStatus,
  LanguageCertificateType,
  LanguageLevel,
  MatchStatus,
  RecognitionApplicationStatus,
  RecognitionStatus,
  RelationStatus,
  VisaStatus,
} from '../../../generated/prisma/client';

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

// Für Operator-Übersicht (View-As) — adminUserId ist der erste AGENCY_ADMIN-
// User der Agentur, Ziel für Token-Impersonation.
export interface AgencyListItem extends AgencyResponse {
  adminUserId: string | null;
}

export interface AgencyProfileCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

// Agentur-Self-Service-Profilseite (Schritt 3) — die kaufmännischen
// Stammdaten, die das Operator-Onboarding (Abschnitt 1.2 in
// 07-meta-spec-saas-multitenancy.md) plausibilisiert.
export interface AgencyProfileResponse extends AgencyResponse {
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

export interface InvoiceResponse {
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

export interface AgencyHospitalRelationResponse {
  id: string;
  hospitalProfileId: string;
  hospitalName: string;
  status: RelationStatus;
  startDate: string | null;
  createdAt: string;
}

export interface HospitalInquiryResponse {
  id: string;
  hospitalProfileId: string;
  hospitalName: string;
  agencyId: string;
  message: string;
  specialty: string | null;
  urgency: InquiryUrgency;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

// Pflegekraft als CRM-Eintrag der Agentur (RA-8042-Pivot) — kein User-Account,
// keine Login-Identität, nur Stammdaten innerhalb der Agency.
export interface CandidateCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

export interface CandidateDocumentResponse {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl: string;
  issuedAt: string | null;
  expiresAt: string | null;
  notes: string | null;
  rejectionReason: string | null;
}

export interface CandidateResponse {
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
  documents: CandidateDocumentResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface AgencyCaseResponse {
  id: string;
  nurseProfileId: string;
  candidateName: string;
  status: CaseStatus;
  createdAt: string;
  updatedAt: string;
}

// Dokument-Tracking v2 (05-meta-spec-recruitment-process.md Abschnitt 5).
export type DocumentWarningStatus =
  | 'ok'
  | 'expiring_soon'
  | 'expired'
  | 'missing';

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

export interface CandidateStageProgressResponse {
  stage1: StageProgress;
  stage2: LockedStageProgress;
  stage3: LockedStageProgress;
  overallPercent: number;
  languageLevelOk: boolean;
}

// Match (Case x Hospital-Ebene) — die Agentur schlägt vor, der Operator
// entscheidet (operator.service.ts: updateMatchStatus). Kein NurseProfile-
// Feld hier, weil Hospital dasselbe Shape (gefiltert) zurückbekommt.
export interface MatchResponse {
  id: string;
  caseId: string;
  hospitalProfileId: string;
  hospitalName: string;
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}
