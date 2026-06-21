import type { DocumentType, NurseDocument } from '../../api/nurse';

export interface PersonalDataFields {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  phoneNumber: string;
}

export interface IdentityFields {
  passportNumber: string;
  passportExpiryDate: string;
  prcLicenseNumber: string;
  prcLicenseExpiryDate: string;
}

export interface QualificationFields {
  qualification: string;
  specialization: string;
  yearsExperience: string;
  languageLevel: string;
  languageCertificateType: string;
  recognitionStatus: string;
  adaptationMeasureRequired: string;
  preferredRegion: string;
  availableFrom: string;
}

export interface OnboardingFormState
  extends PersonalDataFields,
    IdentityFields,
    QualificationFields {}

export const EMPTY_FORM_STATE: OnboardingFormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  nationality: '',
  phoneNumber: '',
  passportNumber: '',
  passportExpiryDate: '',
  prcLicenseNumber: '',
  prcLicenseExpiryDate: '',
  qualification: '',
  specialization: '',
  yearsExperience: '',
  languageLevel: '',
  languageCertificateType: '',
  recognitionStatus: '',
  adaptationMeasureRequired: '',
  preferredRegion: '',
  availableFrom: '',
};

export const LANGUAGE_LEVEL_OPTIONS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const LANGUAGE_CERTIFICATE_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'GOETHE', label: 'Goethe-Institut' },
  { value: 'TELC', label: 'telc' },
  { value: 'OESD', label: 'ÖSD' },
  { value: 'OTHER', label: 'Sonstiges' },
];

export const RECOGNITION_STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'NOT_STARTED', label: 'Noch nicht begonnen' },
  { value: 'IN_PROGRESS', label: 'In Bearbeitung' },
  { value: 'PARTIAL', label: 'Teilweise anerkannt' },
  { value: 'FULL', label: 'Vollständig anerkannt' },
];

export const ADAPTATION_MEASURE_OPTIONS: { value: string; label: string }[] = [
  { value: 'UNKNOWN', label: 'Noch unbekannt' },
  { value: 'NONE', label: 'Keine Maßnahme erforderlich' },
  { value: 'ADAPTATION_COURSE', label: 'Anpassungslehrgang' },
  { value: 'EXAM', label: 'Kenntnisprüfung' },
];

export const REQUIRED_DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'passport', label: 'Reisepass' },
  { value: 'prc_license', label: 'PRC-Lizenz' },
  { value: 'degree_certificate', label: 'Abschlusszeugnis' },
  { value: 'transcript_of_records', label: 'Notenübersicht (Transcript of Records)' },
  { value: 'nbi_clearance', label: 'NBI Clearance' },
  { value: 'nursing_board_certificate', label: 'Board-Zertifikat (Nursing Board)' },
  { value: 'medical_fitness_certificate', label: 'Ärztliches Gesundheitszeugnis' },
  { value: 'language_certificate', label: 'Sprachzertifikat' },
  { value: 'birth_certificate', label: 'Geburtsurkunde' },
  { value: 'resume', label: 'Lebenslauf' },
];

export function isDocumentTypeSubmitted(
  documents: NurseDocument[],
  type: DocumentType,
): boolean {
  return documents.some((doc) => doc.type === type);
}
