import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLifecycleService } from '../account/account-lifecycle.service';
import { UpdateHospitalProfileDto } from './dto/update-hospital-profile.dto';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import { CreateHospitalInquiryDto } from './dto/create-hospital-inquiry.dto';
import {
  AgencyDirectoryItem,
  HospitalMatchResponse,
  HospitalProfileCompleteness,
  HospitalProfileResponse,
  HospitalRelationResponse,
  HospitalRequirementDetailResponse,
  HospitalRequirementResponse,
  SentHospitalInquiryResponse,
} from './types/hospital.types';
import {
  AgencyHospitalRelation,
  HospitalInquiry,
  HospitalProfile,
  HospitalRequirement,
} from '../../generated/prisma/client';

function toRequirementResponse(
  requirement: HospitalRequirement,
): HospitalRequirementResponse {
  return {
    id: requirement.id,
    specialty: requirement.specialty,
    startDate: requirement.startDate.toISOString(),
    durationMonths: requirement.durationMonths,
    desiredQualifications: requirement.desiredQualifications,
    status: requirement.status,
    createdAt: requirement.createdAt.toISOString(),
    updatedAt: requirement.updatedAt.toISOString(),
  };
}

// Pflichtfelder vor dem ersten Requirement-Post (05-meta-spec-recruitment-
// process.md Abschnitt 5.2) — `name` deckt "hospitalName" aus der Spec ab,
// `contactName` deckt "contactPersonName" ab (Feldnamen im Schema
// beibehalten, um Breaking-Changes an bestehenden Relationen zu vermeiden).
const REQUIRED_FIELD_LABELS: Record<string, string> = {
  name: 'Name der Klinik',
  address: 'Adresse',
  city: 'Stadt',
  federalState: 'Bundesland',
  contactName: 'Ansprechpartner',
  contactPhone: 'Telefonnummer des Ansprechpartners',
};

function computeCompleteness(
  profile: HospitalProfile,
): HospitalProfileCompleteness {
  const missingFields = Object.entries(REQUIRED_FIELD_LABELS)
    .filter(([key]) => {
      const value = profile[key as keyof HospitalProfile];
      return value === null || value === undefined;
    })
    .map(([, label]) => label);

  if (profile.departmentTypes.length === 0) {
    missingFields.push('Fachabteilungen');
  }

  const total = Object.keys(REQUIRED_FIELD_LABELS).length + 1;
  const filled = total - missingFields.length;
  return {
    percent: Math.round((filled / total) * 100),
    missingFields,
    isComplete: missingFields.length === 0,
  };
}

function toProfileResponse(profile: HospitalProfile): HospitalProfileResponse {
  return {
    id: profile.id,
    name: profile.name,
    clinicType: profile.clinicType,
    address: profile.address,
    city: profile.city,
    federalState: profile.federalState,
    contactName: profile.contactName,
    contactPersonRole: profile.contactPersonRole,
    contactPhone: profile.contactPhone,
    bedCount: profile.bedCount,
    departmentTypes: profile.departmentTypes,
    offersLanguageSupport: profile.offersLanguageSupport,
    offersAdaptationProgram: profile.offersAdaptationProgram,
    coversRelocationCosts: profile.coversRelocationCosts,
    completeness: computeCompleteness(profile),
  };
}

@Injectable()
export class HospitalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountLifecycle: AccountLifecycleService,
  ) {}

  async getProfile(userId: string): Promise<HospitalProfileResponse> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Profile not yet created.');
    }
    return toProfileResponse(profile);
  }

  // Upsert-Semantik wie beim Nurse-Profil-Onboarding: das Profilformular
  // kann als Draft gespeichert werden, bevor alle Pflichtfelder ausgefüllt
  // sind. Die Pflichtfeld-Prüfung greift erst bei createRequirement.
  async updateProfile(
    userId: string,
    dto: UpdateHospitalProfileDto,
  ): Promise<HospitalProfileResponse> {
    const existing = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });

    const data = {
      name: dto.name,
      clinicType: dto.clinicType ?? null,
      address: dto.address ?? null,
      city: dto.city ?? null,
      federalState: dto.federalState ?? null,
      contactName: dto.contactName ?? null,
      contactPersonRole: dto.contactPersonRole ?? null,
      contactPhone: dto.contactPhone ?? null,
      bedCount: dto.bedCount ?? null,
      departmentTypes: dto.departmentTypes ?? [],
      offersLanguageSupport: dto.offersLanguageSupport ?? null,
      offersAdaptationProgram: dto.offersAdaptationProgram ?? null,
      coversRelocationCosts: dto.coversRelocationCosts ?? null,
    };

    const profile = await this.prisma.hospitalProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    if (existing) {
      await this.auditProfileChanges(userId, existing, profile);
    }

    return toProfileResponse(profile);
  }

  // Daten-Update-Regeln (06-meta-spec-datenschutz-business.md Abschnitt 2.4):
  // Namensänderung der Klinik nach Erstverifikation erfordert erneuten
  // Double-Opt-In; alle übrigen Felder sind frei änderbar. Jede Änderung
  // wird protokolliert.
  private async auditProfileChanges(
    userId: string,
    before: HospitalProfile,
    after: HospitalProfile,
  ): Promise<void> {
    const trackedFields: Array<keyof HospitalProfile> = [
      'name',
      'clinicType',
      'address',
      'city',
      'federalState',
      'contactName',
      'contactPersonRole',
      'contactPhone',
      'bedCount',
      'departmentTypes',
      'offersLanguageSupport',
      'offersAdaptationProgram',
      'coversRelocationCosts',
    ];
    for (const field of trackedFields) {
      const oldValue = before[field];
      const newValue = after[field];
      if (String(oldValue ?? '') === String(newValue ?? '')) continue;
      await this.accountLifecycle.writeAuditLog({
        userId,
        actorId: userId,
        action: 'profile.field.changed',
        field,
        oldValue: oldValue == null ? null : String(oldValue),
        newValue: newValue == null ? null : String(newValue),
      });
    }

    if (before.name !== after.name) {
      const user = await this.prisma.user.findUniqueOrThrow({
        where: { id: userId },
      });
      if (user.emailVerified) {
        await this.accountLifecycle.triggerReverification(userId, user.email);
        await this.accountLifecycle.writeAuditLog({
          userId,
          actorId: userId,
          action: 'profile.name.change_requires_reverification',
        });
      }
    }
  }

  // Pflichtfelder aus dem Klinik-Profil müssen vollständig sein, bevor die
  // erste Stellenanforderung angelegt werden kann (explizite Anforderung
  // "Pflichtfelder vor dem ersten Requirement-Post erzwingen").
  private async requireCompleteProfile(
    userId: string,
  ): Promise<HospitalProfile> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new BadRequestException(
        'Bitte zuerst dein Klinik-Profil ausfüllen, bevor du eine Anforderung anlegst.',
      );
    }
    const completeness = computeCompleteness(profile);
    if (!completeness.isComplete) {
      throw new BadRequestException(
        `Klinik-Profil ist noch unvollständig. Fehlende Pflichtfelder: ${completeness.missingFields.join(', ')}.`,
      );
    }
    return profile;
  }

  async createRequirement(
    userId: string,
    dto: CreateRequirementDto,
  ): Promise<HospitalRequirementResponse> {
    const profile = await this.requireCompleteProfile(userId);
    const requirement = await this.prisma.hospitalRequirement.create({
      data: {
        hospitalProfileId: profile.id,
        specialty: dto.specialty,
        startDate: new Date(dto.startDate),
        durationMonths: dto.durationMonths ?? null,
        desiredQualifications: dto.desiredQualifications ?? null,
      },
    });
    return toRequirementResponse(requirement);
  }

  async listRequirements(
    userId: string,
  ): Promise<HospitalRequirementResponse[]> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) return [];
    const requirements = await this.prisma.hospitalRequirement.findMany({
      where: { hospitalProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
    return requirements.map(toRequirementResponse);
  }

  private async findOwnRequirement(userId: string, requirementId: string) {
    const requirement = await this.prisma.hospitalRequirement.findUnique({
      where: { id: requirementId },
      include: { hospitalProfile: true },
    });
    if (!requirement || requirement.hospitalProfile.userId !== userId) {
      throw new NotFoundException('Anforderung nicht gefunden.');
    }
    return requirement;
  }

  async getRequirement(
    userId: string,
    requirementId: string,
  ): Promise<HospitalRequirementDetailResponse> {
    const requirement = await this.findOwnRequirement(userId, requirementId);
    return { ...toRequirementResponse(requirement), matchedCandidates: [] };
  }

  async updateRequirement(
    userId: string,
    requirementId: string,
    dto: UpdateRequirementDto,
  ): Promise<HospitalRequirementResponse> {
    const requirement = await this.findOwnRequirement(userId, requirementId);
    if (requirement.status !== 'open') {
      throw new BadRequestException(
        'Nur offene Anforderungen können bearbeitet werden.',
      );
    }
    const updated = await this.prisma.hospitalRequirement.update({
      where: { id: requirement.id },
      data: {
        ...(dto.specialty !== undefined && { specialty: dto.specialty }),
        ...(dto.startDate !== undefined && {
          startDate: new Date(dto.startDate),
        }),
        ...(dto.durationMonths !== undefined && {
          durationMonths: dto.durationMonths,
        }),
        ...(dto.desiredQualifications !== undefined && {
          desiredQualifications: dto.desiredQualifications,
        }),
      },
    });
    return toRequirementResponse(updated);
  }

  async closeRequirement(
    userId: string,
    requirementId: string,
  ): Promise<HospitalRequirementResponse> {
    const requirement = await this.findOwnRequirement(userId, requirementId);
    const updated = await this.prisma.hospitalRequirement.update({
      where: { id: requirement.id },
      data: { status: 'closed' },
    });
    return toRequirementResponse(updated);
  }

  // Agentur-Verzeichnis (Schritt 2/3) — RA-8042-Leitplanke: niemals
  // NurseProfile-Felder, candidateCount ist eine aggregierte Zahl.
  async listAgencyDirectory(): Promise<AgencyDirectoryItem[]> {
    const agencies = await this.prisma.agency.findMany({
      where: { status: { not: 'suspended' } },
      orderBy: { name: 'asc' },
      include: { _count: { select: { nurseProfiles: true } } },
    });
    return agencies.map((agency) => ({
      id: agency.id,
      name: agency.name,
      country: agency.country,
      status: agency.status,
      specializations: agency.specializations,
      teamSize: agency.teamSize,
      candidateCount: agency._count.nurseProfiles,
    }));
  }

  private async requireOwnProfile(userId: string): Promise<HospitalProfile> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new BadRequestException(
        'Bitte zuerst dein Klinik-Profil ausfüllen.',
      );
    }
    return profile;
  }

  async createInquiry(
    userId: string,
    dto: CreateHospitalInquiryDto,
  ): Promise<SentHospitalInquiryResponse> {
    const profile = await this.requireOwnProfile(userId);
    const agency = await this.prisma.agency.findUnique({
      where: { id: dto.agencyId },
    });
    if (!agency) {
      throw new NotFoundException('Agentur nicht gefunden.');
    }

    const inquiry = await this.prisma.hospitalInquiry.create({
      data: {
        hospitalProfileId: profile.id,
        agencyId: dto.agencyId,
        message: dto.message,
        specialty: dto.specialty ?? null,
        urgency: dto.urgency ?? 'medium',
      },
      include: { agency: true },
    });
    return toSentInquiryResponse(inquiry);
  }

  async listInquiries(userId: string): Promise<SentHospitalInquiryResponse[]> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) return [];
    const inquiries = await this.prisma.hospitalInquiry.findMany({
      where: { hospitalProfileId: profile.id },
      include: { agency: true },
      orderBy: { createdAt: 'desc' },
    });
    return inquiries.map(toSentInquiryResponse);
  }

  async listRelations(userId: string): Promise<HospitalRelationResponse[]> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) return [];
    const relations = await this.prisma.agencyHospitalRelation.findMany({
      where: { hospitalProfileId: profile.id },
      include: { agency: true },
      orderBy: { createdAt: 'desc' },
    });
    return relations.map(toRelationResponse);
  }

  // RA-8042-konforme Match-Übersicht (Schritt 4) — niemals NurseProfile-
  // Felder, candidateCount ist immer 1 (Case ist 1:1 zu NurseProfile),
  // dient nur dazu, das Response-Shape analog zu listAgencyDirectory zu
  // halten, ohne je einen Namen oder ein Profilfeld zurückzugeben.
  async listMatches(userId: string): Promise<HospitalMatchResponse[]> {
    const profile = await this.prisma.hospitalProfile.findUnique({
      where: { userId },
    });
    if (!profile) return [];

    const matches = await this.prisma.match.findMany({
      where: { hospitalProfileId: profile.id },
      include: { case: { include: { agency: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return matches.map((match) => ({
      id: match.id,
      caseId: match.caseId,
      caseStatus: match.case.status,
      agencyName: match.case.agency?.name ?? 'Unbekannte Agentur',
      status: match.status,
      candidateCount: 1,
      createdAt: match.createdAt.toISOString(),
    }));
  }
}

function toSentInquiryResponse(
  inquiry: HospitalInquiry & { agency: { name: string } },
): SentHospitalInquiryResponse {
  return {
    id: inquiry.id,
    agencyId: inquiry.agencyId,
    agencyName: inquiry.agency.name,
    message: inquiry.message,
    specialty: inquiry.specialty,
    urgency: inquiry.urgency,
    status: inquiry.status,
    createdAt: inquiry.createdAt.toISOString(),
    updatedAt: inquiry.updatedAt.toISOString(),
  };
}

function toRelationResponse(
  relation: AgencyHospitalRelation & { agency: { name: string } },
): HospitalRelationResponse {
  return {
    id: relation.id,
    agencyId: relation.agencyId,
    agencyName: relation.agency.name,
    status: relation.status,
    startDate: relation.startDate?.toISOString() ?? null,
    createdAt: relation.createdAt.toISOString(),
  };
}
