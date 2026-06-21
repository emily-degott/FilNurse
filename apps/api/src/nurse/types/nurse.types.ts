import {
  AdaptationMeasureRequired,
  CaseStatus,
  DocumentStatus,
  DocumentType,
  LanguageCertificateType,
  LanguageLevel,
  RecognitionStatus,
} from '../../../generated/prisma/client';

// Profil-Vollständigkeit (UX: NurseDashboard-Anzeige "wieviel % ist
// ausgefüllt") — Pflichtfeld-Liste gemäß 05-meta-spec-recruitment-
// process.md Abschnitt 5.1.
export interface ProfileCompleteness {
  percent: number;
  missingFields: string[];
}

export interface NurseProfileResponse {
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

export interface DocumentResponse {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  fileUrl: string;
  expiresAt: string | null;
  rejectionReason: string | null;
}

export interface CaseStatusResponse {
  caseId: string;
  status: CaseStatus;
  updatedAt: string;
}
