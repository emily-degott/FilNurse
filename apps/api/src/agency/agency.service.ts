import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAgencyDto } from './dto/create-agency.dto';
import { UpdateAgencyStatusDto } from './dto/update-agency-status.dto';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { UpdateCandidateDto } from './dto/update-candidate.dto';
import { UploadCandidateDocumentDto } from './dto/upload-candidate-document.dto';
import { CreateCaseDto } from './dto/create-case.dto';
import { UpdateAgencyProfileDto } from './dto/update-agency-profile.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';
import { ProposeMatchDto } from './dto/propose-match.dto';
import { UpdateCaseStatusDto } from './dto/update-case-status.dto';
import { UpdateRecognitionDto } from './dto/update-recognition.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { UpdateLanguageDto } from './dto/update-language.dto';
import {
  AgencyCaseResponse,
  AgencyHospitalRelationResponse,
  AgencyListItem,
  AgencyOverviewResponse,
  AgencyProfileCompleteness,
  AgencyProfileResponse,
  AgencyResponse,
  CandidateCompleteness,
  CandidateDocumentResponse,
  CandidateResponse,
  CandidateStageProgressResponse,
  DocumentWarning,
  HospitalInquiryResponse,
  InvoiceResponse,
  LockedStageProgress,
  MatchResponse,
  StageProgress,
} from './types/agency.types';
import {
  Agency,
  AgencyHospitalRelation,
  Case,
  Document as NurseDocument,
  DocumentType,
  HospitalInquiry,
  HospitalProfile,
  Invoice,
  Match,
  NurseProfile,
} from '../../generated/prisma/client';
import type { RequestUser } from '../auth/jwt.strategy';

const BCRYPT_ROUNDS = 12;

function toAgencyResponse(agency: Agency): AgencyResponse {
  return {
    id: agency.id,
    name: agency.name,
    country: agency.country,
    status: agency.status,
    plan: agency.plan,
    createdAt: agency.createdAt.toISOString(),
  };
}

// Profil-Pflichtfelder analog zum Hospital-Onboarding-Pattern (CLAUDE.md:
// Draft-Save erlaubt, Vollständigkeits-Anzeige statt DB-Constraint).
const AGENCY_PROFILE_REQUIRED_FIELD_LABELS: Record<string, string> = {
  dmwLicenseNumber: 'DMW-Lizenznummer',
  address: 'Adresse',
  city: 'Stadt',
  website: 'Website',
  description: 'Beschreibung',
  foundedYear: 'Gründungsjahr',
  teamSize: 'Teamgröße',
};

function computeAgencyProfileCompleteness(
  agency: Agency,
): AgencyProfileCompleteness {
  const missingFields = Object.entries(AGENCY_PROFILE_REQUIRED_FIELD_LABELS)
    .filter(([key]) => {
      const value = agency[key as keyof Agency];
      return value === null || value === undefined;
    })
    .map(([, label]) => label);

  if (agency.specializations.length === 0) {
    missingFields.push('Spezialisierungen');
  }

  const total = Object.keys(AGENCY_PROFILE_REQUIRED_FIELD_LABELS).length + 1;
  const filled = total - missingFields.length;
  return {
    percent: Math.round((filled / total) * 100),
    missingFields,
    isComplete: missingFields.length === 0,
  };
}

function toAgencyProfileResponse(agency: Agency): AgencyProfileResponse {
  return {
    ...toAgencyResponse(agency),
    dmwLicenseNumber: agency.dmwLicenseNumber,
    dmwLicenseExpiry: agency.dmwLicenseExpiry?.toISOString() ?? null,
    address: agency.address,
    city: agency.city,
    website: agency.website,
    description: agency.description,
    specializations: agency.specializations,
    foundedYear: agency.foundedYear,
    teamSize: agency.teamSize,
    completeness: computeAgencyProfileCompleteness(agency),
  };
}

function toInvoiceResponse(
  invoice: Invoice & { hospital?: HospitalProfile | null },
): InvoiceResponse {
  return {
    id: invoice.id,
    agencyId: invoice.agencyId,
    hospitalId: invoice.hospitalId,
    hospitalName: invoice.hospital?.name ?? null,
    caseId: invoice.caseId,
    number: invoice.number,
    status: invoice.status,
    amountEur: invoice.amountEur.toString(),
    dueDate: invoice.dueDate?.toISOString() ?? null,
    paidAt: invoice.paidAt?.toISOString() ?? null,
    description: invoice.description,
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString(),
  };
}

function toRelationResponse(
  relation: AgencyHospitalRelation & { hospitalProfile: HospitalProfile },
): AgencyHospitalRelationResponse {
  return {
    id: relation.id,
    hospitalProfileId: relation.hospitalProfileId,
    hospitalName: relation.hospitalProfile.name,
    status: relation.status,
    startDate: relation.startDate?.toISOString() ?? null,
    createdAt: relation.createdAt.toISOString(),
  };
}

function toInquiryResponse(
  inquiry: HospitalInquiry & { hospitalProfile: HospitalProfile },
): HospitalInquiryResponse {
  return {
    id: inquiry.id,
    hospitalProfileId: inquiry.hospitalProfileId,
    hospitalName: inquiry.hospitalProfile.name,
    agencyId: inquiry.agencyId,
    message: inquiry.message,
    specialty: inquiry.specialty,
    urgency: inquiry.urgency,
    status: inquiry.status,
    createdAt: inquiry.createdAt.toISOString(),
    updatedAt: inquiry.updatedAt.toISOString(),
  };
}

function toMatchResponse(
  match: Match & { hospitalProfile: HospitalProfile },
): MatchResponse {
  return {
    id: match.id,
    caseId: match.caseId,
    hospitalProfileId: match.hospitalProfileId,
    hospitalName: match.hospitalProfile.name,
    status: match.status,
    createdAt: match.createdAt.toISOString(),
    updatedAt: match.updatedAt.toISOString(),
  };
}

// Pflichtfelder vor "vollständig" (05-meta-spec-recruitment-process.md
// Abschnitt 5.1) — eine Teilmenge der vollen Felderliste, analog zum
// bisherigen Nurse-Onboarding-Pattern (Eintrag kann als Draft existieren,
// bevor alle Felder befüllt sind).
const REQUIRED_FIELD_LABELS: Record<string, string> = {
  firstName: 'Vorname',
  lastName: 'Nachname',
  dateOfBirth: 'Geburtsdatum',
  nationality: 'Staatsangehörigkeit',
  passportNumber: 'Passnummer',
  prcLicenseNumber: 'PRC-Lizenznummer',
  qualification: 'Qualifikation',
  yearsExperience: 'Berufserfahrung',
  languageLevel: 'Sprachniveau',
  preferredRegion: 'Bevorzugte Region',
  availableFrom: 'Verfügbar ab',
  phoneNumber: 'Telefonnummer',
};

function computeCompleteness(profile: NurseProfile): CandidateCompleteness {
  const missingFields = Object.entries(REQUIRED_FIELD_LABELS)
    .filter(([key]) => {
      const value = profile[key as keyof NurseProfile];
      return value === null || value === undefined;
    })
    .map(([, label]) => label);

  const total = Object.keys(REQUIRED_FIELD_LABELS).length;
  const filled = total - missingFields.length;
  return {
    percent: Math.round((filled / total) * 100),
    missingFields,
    isComplete: missingFields.length === 0,
  };
}

function toDocumentResponse(
  document: NurseDocument,
): CandidateDocumentResponse {
  return {
    id: document.id,
    type: document.type,
    status: document.status,
    fileUrl: document.fileUrl,
    issuedAt: document.issuedAt?.toISOString() ?? null,
    expiresAt: document.expiresAt?.toISOString() ?? null,
    notes: document.notes,
    rejectionReason: document.rejectionReason,
  };
}

function toCandidateResponse(
  profile: NurseProfile & { documents?: NurseDocument[]; case?: Case | null },
): CandidateResponse {
  return {
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    dateOfBirth: profile.dateOfBirth?.toISOString() ?? null,
    nationality: profile.nationality,
    phoneNumber: profile.phoneNumber,
    passportNumber: profile.passportNumber,
    passportExpiryDate: profile.passportExpiryDate?.toISOString() ?? null,
    prcLicenseNumber: profile.prcLicenseNumber,
    prcLicenseExpiryDate: profile.prcLicenseExpiryDate?.toISOString() ?? null,
    qualification: profile.qualification,
    specialization: profile.specialization,
    yearsExperience: profile.yearsExperience,
    languageLevel: profile.languageLevel,
    languageCertificateType: profile.languageCertificateType,
    recognitionStatus: profile.recognitionStatus,
    adaptationMeasureRequired: profile.adaptationMeasureRequired,
    recognitionApplicationStatus: profile.recognitionApplicationStatus,
    recognitionSubmittedAt:
      profile.recognitionSubmittedAt?.toISOString() ?? null,
    recognitionConfirmedAt:
      profile.recognitionConfirmedAt?.toISOString() ?? null,
    visaStatus: profile.visaStatus,
    visaSubmittedAt: profile.visaSubmittedAt?.toISOString() ?? null,
    visaConfirmedAt: profile.visaConfirmedAt?.toISOString() ?? null,
    preferredRegion: profile.preferredRegion,
    availableFrom: profile.availableFrom?.toISOString() ?? null,
    completeness: computeCompleteness(profile),
    caseStatus: profile.case?.status ?? null,
    documents: (profile.documents ?? []).map(toDocumentResponse),
    createdAt: profile.createdAt.toISOString(),
    updatedAt: profile.updatedAt.toISOString(),
  };
}

function toCaseResponse(
  caseRecord: Case & { nurseProfile: NurseProfile },
): AgencyCaseResponse {
  return {
    id: caseRecord.id,
    nurseProfileId: caseRecord.nurseProfileId,
    candidateName: `${caseRecord.nurseProfile.firstName} ${caseRecord.nurseProfile.lastName}`,
    status: caseRecord.status,
    createdAt: caseRecord.createdAt.toISOString(),
    updatedAt: caseRecord.updatedAt.toISOString(),
  };
}

function toDateOrNull(value?: string): Date | null | undefined {
  if (value === undefined) return undefined;
  return value ? new Date(value) : null;
}

// Dokument-Tracking v2 (05-meta-spec-recruitment-process.md Abschnitt 5) —
// Ablaufwarnungen pro DocumentType. warnDaysBefore zählt ab expiresAt,
// maxAgeDays ab issuedAt (für Dokumente ohne festes Ablaufdatum wie NBI).
const EXPIRY_RULES: Partial<
  Record<DocumentType, { warnDaysBefore?: number; maxAgeDays?: number }>
> = {
  passport: { warnDaysBefore: 90 },
  prc_license: { warnDaysBefore: 60 },
  nbi_clearance: { maxAgeDays: 150 },
  language_certificate: { warnDaysBefore: 0 },
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysBetween(from: Date, to: Date): number {
  return Math.ceil((to.getTime() - from.getTime()) / MS_PER_DAY);
}

function warningForDocument(document: NurseDocument): DocumentWarning {
  const rule = EXPIRY_RULES[document.type];
  const base: DocumentWarning = {
    documentId: document.id,
    type: document.type,
    status: 'ok',
    daysRemaining: null,
  };
  if (!rule) return base;

  const now = new Date();

  if (rule.maxAgeDays !== undefined) {
    if (!document.issuedAt) return base;
    const ageDays = daysBetween(document.issuedAt, now);
    const daysRemaining = rule.maxAgeDays - ageDays;
    return {
      ...base,
      status: daysRemaining < 0 ? 'expired' : 'expiring_soon',
      daysRemaining,
    };
  }

  if (rule.warnDaysBefore !== undefined) {
    if (!document.expiresAt) return base;
    const daysRemaining = daysBetween(now, document.expiresAt);
    if (daysRemaining < 0) {
      return { ...base, status: 'expired', daysRemaining };
    }
    if (daysRemaining <= rule.warnDaysBefore) {
      return { ...base, status: 'expiring_soon', daysRemaining };
    }
    return { ...base, daysRemaining };
  }

  return base;
}

function getDocumentWarnings(documents: NurseDocument[]): DocumentWarning[] {
  return documents
    .filter((document) => EXPIRY_RULES[document.type] !== undefined)
    .map(warningForDocument);
}

// Pflichtdokumente je Prozess-Stufe (05-meta-spec-recruitment-process.md
// Abschnitt 5.1) — Stufe 2/3 sind erst freigeschaltet, wenn die jeweils
// vorhergehende Stufe vollständig ist.
const STAGE_1_REQUIRED: DocumentType[] = [
  'passport',
  'prc_license',
  'degree_certificate',
  'transcript_of_records',
  'nbi_clearance',
  'resume',
  'medical_fitness_certificate',
];

const STAGE_2_REQUIRED: DocumentType[] = [
  'apostille_translations',
  'recognition_application_confirmation',
  'language_certificate',
];

const STAGE_3_REQUIRED: DocumentType[] = [
  'employment_contract',
  'visa_application_confirmation',
  'health_insurance_proof',
  'housing_proof',
];

function missingTypes(
  required: DocumentType[],
  documents: NurseDocument[],
): DocumentType[] {
  const present = new Set(documents.map((document) => document.type));
  return required.filter((type) => !present.has(type));
}

function computeCandidateStageProgress(
  candidate: NurseProfile & { documents: NurseDocument[] },
): CandidateStageProgressResponse {
  const { documents } = candidate;

  const stage1Missing = missingTypes(STAGE_1_REQUIRED, documents);
  const stage1: StageProgress = {
    complete: stage1Missing.length === 0,
    missing: stage1Missing,
    warnings: getDocumentWarnings(
      documents.filter((document) => STAGE_1_REQUIRED.includes(document.type)),
    ),
  };

  const stage2Missing = missingTypes(STAGE_2_REQUIRED, documents);
  const stage2: LockedStageProgress = {
    complete: stage2Missing.length === 0,
    missing: stage2Missing,
    locked: !stage1.complete,
  };

  const stage3Missing = missingTypes(STAGE_3_REQUIRED, documents);
  const stage3: LockedStageProgress = {
    complete: stage3Missing.length === 0,
    missing: stage3Missing,
    locked: !stage2.complete,
  };

  const totalRequired =
    STAGE_1_REQUIRED.length + STAGE_2_REQUIRED.length + STAGE_3_REQUIRED.length;
  const totalMissing =
    stage1Missing.length + stage2Missing.length + stage3Missing.length;
  const overallPercent = Math.round(
    ((totalRequired - totalMissing) / totalRequired) * 100,
  );

  const languageLevelOk =
    candidate.languageLevel === 'B2' || candidate.languageLevel === 'C1';

  return { stage1, stage2, stage3, overallPercent, languageLevelOk };
}

// 07-meta-spec-saas-multitenancy.md Abschnitt 1/4: Operator legt Agenturen
// an und genehmigt sie, AGENCY_ADMIN sieht nur die eigene Agentur.
@Injectable()
export class AgencyService {
  constructor(private readonly prisma: PrismaService) {}

  // Operator-only (07-meta-spec-saas-multitenancy.md Abschnitt 1.3): kein
  // Self-Service-Signup im MVP. Legt Agency + ersten AGENCY_ADMIN-Account in
  // einer Transaktion an, Status startet als `trial`.
  async createAgency(dto: CreateAgencyDto): Promise<AgencyResponse> {
    const existingAdmin = await this.prisma.user.findUnique({
      where: { email: dto.adminEmail },
    });
    if (existingAdmin) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.adminPassword, BCRYPT_ROUNDS);

    const agency = await this.prisma.agency.create({
      data: {
        name: dto.name,
        country: dto.country,
        users: {
          create: {
            email: dto.adminEmail,
            passwordHash,
            role: 'AGENCY_ADMIN',
            emailVerified: true,
          },
        },
      },
    });

    return toAgencyResponse(agency);
  }

  // AGENCY_ADMIN sieht nur die eigene Agency (Datentrennung,
  // 07-meta-spec-saas-multitenancy.md Abschnitt 5) — Operator darf jede
  // Agency abrufen.
  async getAgencyById(
    id: string,
    user: RequestUser,
  ): Promise<AgencyOverviewResponse> {
    if (user.agencyId && user.agencyId !== id) {
      throw new ForbiddenException('Kein Zugriff auf diese Agentur.');
    }
    return this.getAgencyOverview(id);
  }

  private async getAgencyOverview(
    agencyId: string,
  ): Promise<AgencyOverviewResponse> {
    const agency = await this.prisma.agency.findUnique({
      where: { id: agencyId },
    });
    if (!agency) {
      throw new NotFoundException('Agentur nicht gefunden.');
    }

    const [activeNurseCount, openCaseCount, connectedHospitalCount] =
      await Promise.all([
        this.prisma.nurseProfile.count({ where: { agencyId } }),
        this.prisma.case.count({
          where: {
            agencyId,
            status: { notIn: ['placed', 'withdrawn', 'rejected'] },
          },
        }),
        this.prisma.hospitalProfile.count({ where: { agencyId } }),
      ]);

    return {
      ...toAgencyResponse(agency),
      activeNurseCount,
      openCaseCount,
      connectedHospitalCount,
    };
  }

  // Operator-only (07-meta-spec-saas-multitenancy.md Abschnitt 5): einzige
  // Rolle mit plattformweitem Überblick über alle Agenturen.
  async listAgencies(): Promise<AgencyListItem[]> {
    const agencies = await this.prisma.agency.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        users: {
          where: { role: 'AGENCY_ADMIN' },
          orderBy: { createdAt: 'asc' },
          take: 1,
          select: { id: true },
        },
      },
    });
    return agencies.map((agency) => ({
      ...toAgencyResponse(agency),
      adminUserId: agency.users[0]?.id ?? null,
    }));
  }

  async updateAgencyStatus(
    id: string,
    dto: UpdateAgencyStatusDto,
  ): Promise<AgencyResponse> {
    const agency = await this.prisma.agency.update({
      where: { id },
      data: { status: dto.status },
    });
    return toAgencyResponse(agency);
  }

  // Pflegekraft-CRM (RA-8042-Pivot, 07-meta-spec-saas-multitenancy.md):
  // ausschließlich von der eigenen Agentur verwaltet, kein User-Account.
  async createCandidate(
    agencyId: string,
    dto: CreateCandidateDto,
  ): Promise<CandidateResponse> {
    const profile = await this.prisma.nurseProfile.create({
      data: {
        agencyId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        dateOfBirth: toDateOrNull(dto.dateOfBirth) ?? null,
        nationality: dto.nationality ?? null,
        phoneNumber: dto.phoneNumber ?? null,
        passportNumber: dto.passportNumber ?? null,
        passportExpiryDate: toDateOrNull(dto.passportExpiryDate) ?? null,
        prcLicenseNumber: dto.prcLicenseNumber ?? null,
        prcLicenseExpiryDate: toDateOrNull(dto.prcLicenseExpiryDate) ?? null,
        qualification: dto.qualification ?? null,
        specialization: dto.specialization ?? null,
        yearsExperience: dto.yearsExperience ?? null,
        languageLevel: dto.languageLevel ?? null,
        languageCertificateType: dto.languageCertificateType ?? null,
        recognitionStatus: dto.recognitionStatus ?? 'NOT_STARTED',
        adaptationMeasureRequired: dto.adaptationMeasureRequired ?? 'UNKNOWN',
        preferredRegion: dto.preferredRegion ?? null,
        availableFrom: toDateOrNull(dto.availableFrom) ?? null,
      },
      include: { documents: true, case: true },
    });
    return toCandidateResponse(profile);
  }

  async listCandidates(agencyId: string): Promise<CandidateResponse[]> {
    const profiles = await this.prisma.nurseProfile.findMany({
      where: { agencyId },
      include: { documents: true, case: true },
      orderBy: { createdAt: 'desc' },
    });
    return profiles.map(toCandidateResponse);
  }

  private async findOwnCandidate(agencyId: string, candidateId: string) {
    const profile = await this.prisma.nurseProfile.findUnique({
      where: { id: candidateId },
      include: { documents: true, case: true },
    });
    if (!profile || profile.agencyId !== agencyId) {
      throw new NotFoundException('Kandidat nicht gefunden.');
    }
    return profile;
  }

  async getCandidate(
    agencyId: string,
    candidateId: string,
  ): Promise<CandidateResponse> {
    return toCandidateResponse(
      await this.findOwnCandidate(agencyId, candidateId),
    );
  }

  async updateCandidate(
    agencyId: string,
    candidateId: string,
    dto: UpdateCandidateDto,
  ): Promise<CandidateResponse> {
    await this.findOwnCandidate(agencyId, candidateId);
    const updated = await this.prisma.nurseProfile.update({
      where: { id: candidateId },
      data: {
        ...(dto.firstName !== undefined && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.dateOfBirth !== undefined && {
          dateOfBirth: toDateOrNull(dto.dateOfBirth),
        }),
        ...(dto.nationality !== undefined && { nationality: dto.nationality }),
        ...(dto.phoneNumber !== undefined && { phoneNumber: dto.phoneNumber }),
        ...(dto.passportNumber !== undefined && {
          passportNumber: dto.passportNumber,
        }),
        ...(dto.passportExpiryDate !== undefined && {
          passportExpiryDate: toDateOrNull(dto.passportExpiryDate),
        }),
        ...(dto.prcLicenseNumber !== undefined && {
          prcLicenseNumber: dto.prcLicenseNumber,
        }),
        ...(dto.prcLicenseExpiryDate !== undefined && {
          prcLicenseExpiryDate: toDateOrNull(dto.prcLicenseExpiryDate),
        }),
        ...(dto.qualification !== undefined && {
          qualification: dto.qualification,
        }),
        ...(dto.specialization !== undefined && {
          specialization: dto.specialization,
        }),
        ...(dto.yearsExperience !== undefined && {
          yearsExperience: dto.yearsExperience,
        }),
        ...(dto.languageLevel !== undefined && {
          languageLevel: dto.languageLevel,
        }),
        ...(dto.languageCertificateType !== undefined && {
          languageCertificateType: dto.languageCertificateType,
        }),
        ...(dto.recognitionStatus !== undefined && {
          recognitionStatus: dto.recognitionStatus,
        }),
        ...(dto.adaptationMeasureRequired !== undefined && {
          adaptationMeasureRequired: dto.adaptationMeasureRequired,
        }),
        ...(dto.preferredRegion !== undefined && {
          preferredRegion: dto.preferredRegion,
        }),
        ...(dto.availableFrom !== undefined && {
          availableFrom: toDateOrNull(dto.availableFrom),
        }),
      },
      include: { documents: true, case: true },
    });
    return toCandidateResponse(updated);
  }

  async deleteCandidate(agencyId: string, candidateId: string): Promise<void> {
    await this.findOwnCandidate(agencyId, candidateId);
    await this.prisma.nurseProfile.delete({ where: { id: candidateId } });
  }

  // Dokument-Upload triggert wie beim bisherigen Nurse-Onboarding einen
  // automatischen draft -> submitted Übergang des Case, sofern bereits einer
  // existiert (05-meta-spec-recruitment-process.md Abschnitt 4).
  async addCandidateDocument(
    agencyId: string,
    candidateId: string,
    dto: UploadCandidateDocumentDto,
  ): Promise<CandidateDocumentResponse> {
    const profile = await this.findOwnCandidate(agencyId, candidateId);

    const document = await this.prisma.document.create({
      data: {
        nurseProfileId: profile.id,
        agencyId,
        type: dto.type,
        fileUrl: dto.fileUrl,
        issuedAt: dto.issuedAt ? new Date(dto.issuedAt) : null,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        notes: dto.notes ?? null,
      },
    });

    if (profile.case && profile.case.status === 'draft') {
      await this.prisma.$transaction([
        this.prisma.case.update({
          where: { id: profile.case.id },
          data: { status: 'submitted' },
        }),
        this.prisma.statusEvent.create({
          data: {
            caseId: profile.case.id,
            fromStatus: 'draft',
            toStatus: 'submitted',
          },
        }),
      ]);
    }

    return toDocumentResponse(document);
  }

  async getCandidateStageProgress(
    agencyId: string,
    candidateId: string,
  ): Promise<CandidateStageProgressResponse> {
    const profile = await this.findOwnCandidate(agencyId, candidateId);
    return computeCandidateStageProgress(profile);
  }

  async updateRecognition(
    agencyId: string,
    candidateId: string,
    dto: UpdateRecognitionDto,
  ): Promise<CandidateResponse> {
    await this.findOwnCandidate(agencyId, candidateId);
    const updated = await this.prisma.nurseProfile.update({
      where: { id: candidateId },
      data: {
        recognitionApplicationStatus: dto.status,
        ...(dto.submittedAt !== undefined && {
          recognitionSubmittedAt: toDateOrNull(dto.submittedAt),
        }),
        ...(dto.confirmedAt !== undefined && {
          recognitionConfirmedAt: toDateOrNull(dto.confirmedAt),
        }),
      },
      include: { documents: true, case: true },
    });
    return toCandidateResponse(updated);
  }

  async updateVisa(
    agencyId: string,
    candidateId: string,
    dto: UpdateVisaDto,
  ): Promise<CandidateResponse> {
    await this.findOwnCandidate(agencyId, candidateId);
    const updated = await this.prisma.nurseProfile.update({
      where: { id: candidateId },
      data: {
        visaStatus: dto.status,
        ...(dto.submittedAt !== undefined && {
          visaSubmittedAt: toDateOrNull(dto.submittedAt),
        }),
        ...(dto.confirmedAt !== undefined && {
          visaConfirmedAt: toDateOrNull(dto.confirmedAt),
        }),
      },
      include: { documents: true, case: true },
    });
    return toCandidateResponse(updated);
  }

  async updateLanguage(
    agencyId: string,
    candidateId: string,
    dto: UpdateLanguageDto,
  ): Promise<CandidateResponse> {
    await this.findOwnCandidate(agencyId, candidateId);
    const updated = await this.prisma.nurseProfile.update({
      where: { id: candidateId },
      data: { languageLevel: dto.languageLevel },
      include: { documents: true, case: true },
    });
    return toCandidateResponse(updated);
  }

  async listCases(agencyId: string): Promise<AgencyCaseResponse[]> {
    const cases = await this.prisma.case.findMany({
      where: { agencyId },
      include: { nurseProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return cases.map(toCaseResponse);
  }

  async createCase(
    agencyId: string,
    dto: CreateCaseDto,
  ): Promise<AgencyCaseResponse> {
    const profile = await this.prisma.nurseProfile.findUnique({
      where: { id: dto.nurseProfileId },
    });
    if (!profile || profile.agencyId !== agencyId) {
      throw new NotFoundException('Kandidat nicht gefunden.');
    }

    const existing = await this.prisma.case.findUnique({
      where: { nurseProfileId: profile.id },
    });
    if (existing) {
      throw new ConflictException(
        'Für diesen Kandidaten existiert bereits ein Case.',
      );
    }

    const created = await this.prisma.case.create({
      data: { nurseProfileId: profile.id, agencyId, status: 'draft' },
      include: { nurseProfile: true },
    });
    return toCaseResponse(created);
  }

  // Direktsetzung des Case-Status durch die eigene Agentur (Schritt 3
  // Kanban-Dropdown) — kein State-Machine-Gate, siehe DTO-Kommentar.
  async updateCaseStatus(
    agencyId: string,
    caseId: string,
    dto: UpdateCaseStatusDto,
  ): Promise<AgencyCaseResponse> {
    const existing = await this.prisma.case.findUnique({
      where: { id: caseId },
    });
    if (!existing || existing.agencyId !== agencyId) {
      throw new NotFoundException('Case nicht gefunden.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: { status: dto.status },
        include: { nurseProfile: true },
      });
      await tx.statusEvent.create({
        data: {
          caseId,
          fromStatus: existing.status,
          toStatus: dto.status,
        },
      });
      return updatedCase;
    });
    return toCaseResponse(updated);
  }

  // Agentur-Self-Service-Profilseite (Schritt 3) — Upsert-Semantik wie beim
  // bestehenden Hospital-Profil (Draft-Save erlaubt).
  async getProfile(agencyId: string): Promise<AgencyProfileResponse> {
    const agency = await this.prisma.agency.findUniqueOrThrow({
      where: { id: agencyId },
    });
    return toAgencyProfileResponse(agency);
  }

  async updateProfile(
    agencyId: string,
    dto: UpdateAgencyProfileDto,
  ): Promise<AgencyProfileResponse> {
    const agency = await this.prisma.agency.update({
      where: { id: agencyId },
      data: {
        ...(dto.dmwLicenseNumber !== undefined && {
          dmwLicenseNumber: dto.dmwLicenseNumber,
        }),
        ...(dto.dmwLicenseExpiry !== undefined && {
          dmwLicenseExpiry: new Date(dto.dmwLicenseExpiry),
        }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.city !== undefined && { city: dto.city }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
        ...(dto.specializations !== undefined && {
          specializations: dto.specializations,
        }),
        ...(dto.foundedYear !== undefined && {
          foundedYear: dto.foundedYear,
        }),
        ...(dto.teamSize !== undefined && { teamSize: dto.teamSize }),
      },
    });
    return toAgencyProfileResponse(agency);
  }

  // Rechnungsverwaltung (Schritt 1/2) — reine CRM-Ablage, kein
  // Payment-Provider-Flow (siehe InvoiceStatus-Kommentar in schema.prisma).
  async listInvoices(agencyId: string): Promise<InvoiceResponse[]> {
    const invoices = await this.prisma.invoice.findMany({
      where: { agencyId },
      include: { hospital: true },
      orderBy: { createdAt: 'desc' },
    });
    return invoices.map(toInvoiceResponse);
  }

  async createInvoice(
    agencyId: string,
    dto: CreateInvoiceDto,
  ): Promise<InvoiceResponse> {
    if (dto.hospitalId) {
      const hospital = await this.prisma.hospitalProfile.findUnique({
        where: { id: dto.hospitalId },
      });
      if (!hospital) {
        throw new NotFoundException('Klinik nicht gefunden.');
      }
    }
    if (dto.caseId) {
      const caseRecord = await this.prisma.case.findUnique({
        where: { id: dto.caseId },
      });
      if (!caseRecord || caseRecord.agencyId !== agencyId) {
        throw new NotFoundException('Case nicht gefunden.');
      }
    }

    const count = await this.prisma.invoice.count({ where: { agencyId } });
    const number = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    const invoice = await this.prisma.invoice.create({
      data: {
        agencyId,
        hospitalId: dto.hospitalId ?? null,
        caseId: dto.caseId ?? null,
        number,
        amountEur: dto.amountEur,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        description: dto.description ?? null,
      },
      include: { hospital: true },
    });
    return toInvoiceResponse(invoice);
  }

  async updateInvoiceStatus(
    agencyId: string,
    invoiceId: string,
    dto: UpdateInvoiceDto,
  ): Promise<InvoiceResponse> {
    const existing = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
    });
    if (!existing || existing.agencyId !== agencyId) {
      throw new NotFoundException('Rechnung nicht gefunden.');
    }
    const invoice = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: dto.status,
        paidAt: dto.status === 'paid' ? new Date() : existing.paidAt,
      },
      include: { hospital: true },
    });
    return toInvoiceResponse(invoice);
  }

  // Klinik-Kooperationen (Schritt 1/2) — Liste der Beziehungen der eigenen
  // Agentur, unabhängig vom anlegenden HospitalProfile.agencyId.
  async listRelations(
    agencyId: string,
  ): Promise<AgencyHospitalRelationResponse[]> {
    const relations = await this.prisma.agencyHospitalRelation.findMany({
      where: { agencyId },
      include: { hospitalProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return relations.map(toRelationResponse);
  }

  // Eingehende Klinik-Anfragen (RA-8042-konform: Klinik kontaktiert
  // Agentur, niemals eine Pflegekraft direkt).
  async listInquiries(agencyId: string): Promise<HospitalInquiryResponse[]> {
    const inquiries = await this.prisma.hospitalInquiry.findMany({
      where: { agencyId },
      include: { hospitalProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return inquiries.map(toInquiryResponse);
  }

  async updateInquiry(
    agencyId: string,
    inquiryId: string,
    dto: UpdateInquiryDto,
  ): Promise<HospitalInquiryResponse> {
    const existing = await this.prisma.hospitalInquiry.findUnique({
      where: { id: inquiryId },
    });
    if (!existing || existing.agencyId !== agencyId) {
      throw new NotFoundException('Anfrage nicht gefunden.');
    }

    const inquiry = await this.prisma.hospitalInquiry.update({
      where: { id: inquiryId },
      data: { status: dto.status },
      include: { hospitalProfile: true },
    });

    // "converted" legt (idempotent) eine aktive Kooperationsbeziehung an —
    // @@unique([agencyId, hospitalProfileId]) verhindert Duplikate.
    if (dto.status === 'converted') {
      await this.prisma.agencyHospitalRelation.upsert({
        where: {
          agencyId_hospitalProfileId: {
            agencyId,
            hospitalProfileId: existing.hospitalProfileId,
          },
        },
        update: { status: 'active', startDate: new Date() },
        create: {
          agencyId,
          hospitalProfileId: existing.hospitalProfileId,
          status: 'active',
          startDate: new Date(),
        },
      });
    }

    return toInquiryResponse(inquiry);
  }

  // Match-System (Backend-Spec Abschnitt 3, Schritt 4) — die Agentur schlägt
  // eine Klinik für einen ihrer Cases vor. RA-8042: Match verbindet Case x
  // HospitalProfile, niemals Pflegekraft x Klinik direkt; die aktive
  // AgencyHospitalRelation ist Voraussetzung (kein "kalter" Vorschlag an
  // eine Klinik ohne bestehende Kooperation).
  async proposeMatch(
    agencyId: string,
    caseId: string,
    dto: ProposeMatchDto,
  ): Promise<MatchResponse> {
    const existingCase = await this.prisma.case.findUnique({
      where: { id: caseId },
    });
    if (!existingCase || existingCase.agencyId !== agencyId) {
      throw new NotFoundException('Case nicht gefunden.');
    }

    const relation = await this.prisma.agencyHospitalRelation.findUnique({
      where: {
        agencyId_hospitalProfileId: {
          agencyId,
          hospitalProfileId: dto.hospitalProfileId,
        },
      },
    });
    if (!relation || relation.status !== 'active') {
      throw new ConflictException(
        'Keine aktive Kooperation mit dieser Klinik.',
      );
    }

    const match = await this.prisma.match.create({
      data: {
        caseId,
        hospitalProfileId: dto.hospitalProfileId,
        status: 'proposed',
      },
      include: { hospitalProfile: true },
    });
    return toMatchResponse(match);
  }

  async listMatchesForCase(
    agencyId: string,
    caseId: string,
  ): Promise<MatchResponse[]> {
    const existingCase = await this.prisma.case.findUnique({
      where: { id: caseId },
    });
    if (!existingCase || existingCase.agencyId !== agencyId) {
      throw new NotFoundException('Case nicht gefunden.');
    }

    const matches = await this.prisma.match.findMany({
      where: { caseId },
      include: { hospitalProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return matches.map(toMatchResponse);
  }

  async withdrawMatch(
    agencyId: string,
    caseId: string,
    matchId: string,
  ): Promise<MatchResponse> {
    const existing = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: { case: true },
    });
    if (
      !existing ||
      existing.caseId !== caseId ||
      existing.case.agencyId !== agencyId
    ) {
      throw new NotFoundException('Match nicht gefunden.');
    }
    if (existing.status !== 'proposed') {
      throw new ConflictException(
        'Nur vorgeschlagene Matches können zurückgezogen werden.',
      );
    }

    const match = await this.prisma.match.update({
      where: { id: matchId },
      data: { status: 'withdrawn' },
      include: { hospitalProfile: true },
    });
    return toMatchResponse(match);
  }
}
