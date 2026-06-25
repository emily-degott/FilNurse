import {
  AgencyStatus,
  CaseStatus,
  ClinicType,
  GermanFederalState,
  InquiryStatus,
  InquiryUrgency,
  MatchStatus,
  RelationStatus,
  RequirementStatus,
} from '../../../generated/prisma/client';

export interface HospitalProfileCompleteness {
  percent: number;
  missingFields: string[];
  isComplete: boolean;
}

export interface HospitalProfileResponse {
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

// RA-8042-Pivot: kein Endpoint liefert dieses Shape je mit echten Daten —
// matchedCandidates ist und bleibt ein leeres Array (siehe
// HospitalRequirementDetailResponse). Der Typ existiert nur noch, um das
// Response-Shape stabil zu halten, nicht um jemals NurseProfile-Daten an
// HOSPITAL_ADMIN zurückzugeben.
export interface CandidateSummary {
  caseId: string;
  qualification: string | null;
  yearsExperience: number | null;
  languageLevel: string | null;
  preferredRegion: string | null;
}

export interface HospitalRequirementResponse {
  id: string;
  specialty: string;
  startDate: string;
  durationMonths: number | null;
  desiredQualifications: string | null;
  status: RequirementStatus;
  createdAt: string;
  updatedAt: string;
}

// Matching gegen Cases existiert noch nicht — siehe HospitalModule-Auftrag
// ("Grundlage für die Matching-Logik"). Platzhalter, bis dahin immer [].
export interface HospitalRequirementDetailResponse extends HospitalRequirementResponse {
  matchedCandidates: CandidateSummary[];
}

// Agentur-Verzeichnis für Kliniken (Schritt 2/3) — RA-8042-Leitplanke:
// candidateCount ist eine aggregierte Zahl (NurseProfile.count), kein
// Profilelement, daher hier explizit erlaubt. Keine NurseProfile-Felder.
export interface AgencyDirectoryItem {
  id: string;
  name: string;
  country: string;
  status: AgencyStatus;
  specializations: string[];
  teamSize: number | null;
  candidateCount: number;
}

export interface SentHospitalInquiryResponse {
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

export interface HospitalRelationResponse {
  id: string;
  agencyId: string;
  agencyName: string;
  status: RelationStatus;
  startDate: string | null;
  createdAt: string;
}

// Match-Übersicht für Kliniken (Schritt 4) — RA-8042-Leitplanke:
// candidateCount ist eine aggregierte Zahl (immer 1, da Case 1:1 zu
// NurseProfile), niemals ein NurseProfile-Feld wie Name oder Qualifikation.
export interface HospitalMatchResponse {
  id: string;
  caseId: string;
  caseStatus: CaseStatus;
  agencyName: string;
  status: MatchStatus;
  candidateCount: number;
  createdAt: string;
}
