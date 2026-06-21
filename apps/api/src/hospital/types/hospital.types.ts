import {
  GermanFederalState,
  MatchStatus,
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

// Komprimiertes Kandidatenprofil für die Suchergebnisliste (UX-Spec 2.2).
// Volle Kontaktdaten sind hier bewusst nicht enthalten (Datenschutz-Gate).
export interface CandidateSummary {
  caseId: string;
  qualification: string | null;
  yearsExperience: number | null;
  languageLevel: string | null;
  preferredRegion: string | null;
}

export interface MatchResponse {
  id: string;
  caseId: string;
  hospitalProfileId: string;
  status: MatchStatus;
  updatedAt: string;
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
