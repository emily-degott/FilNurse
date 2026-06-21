import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccountLifecycleService } from '../account/account-lifecycle.service';
import { UpdateNurseProfileDto } from './dto/update-nurse-profile.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import {
  CaseStatusResponse,
  DocumentResponse,
  NurseProfileResponse,
  ProfileCompleteness,
} from './types/nurse.types';
import { Document, NurseProfile } from '../../generated/prisma/client';

function toIso(date: Date | null): string | null {
  return date ? date.toISOString() : null;
}

// Pflichtfeld-Liste für die Profil-Vollständigkeits-Anzeige (NurseDashboard)
// — abgeleitet aus 05-meta-spec-recruitment-process.md Abschnitt 5.1.
// recognitionStatus/adaptationMeasureRequired sind ausgeschlossen, weil sie
// DB-Defaults haben und damit nie "fehlend" sein können.
const REQUIRED_FIELD_LABELS: Record<string, string> = {
  firstName: 'Vorname',
  lastName: 'Nachname',
  dateOfBirth: 'Geburtsdatum',
  nationality: 'Nationalität',
  phoneNumber: 'Telefonnummer',
  passportNumber: 'Reisepassnummer',
  passportExpiryDate: 'Reisepass-Ablaufdatum',
  prcLicenseNumber: 'PRC-Lizenznummer',
  prcLicenseExpiryDate: 'PRC-Lizenz-Ablaufdatum',
  qualification: 'Qualifikation',
  yearsExperience: 'Berufserfahrung',
  languageLevel: 'Sprachniveau',
};

function computeCompleteness(profile: NurseProfile): ProfileCompleteness {
  const missingFields = Object.entries(REQUIRED_FIELD_LABELS)
    .filter(([key]) => {
      const value = profile[key as keyof NurseProfile];
      return value === null || value === undefined;
    })
    .map(([, label]) => label);

  const total = Object.keys(REQUIRED_FIELD_LABELS).length;
  const filled = total - missingFields.length;
  return { percent: Math.round((filled / total) * 100), missingFields };
}

function toProfileResponse(profile: NurseProfile): NurseProfileResponse {
  return {
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    dateOfBirth: toIso(profile.dateOfBirth),
    nationality: profile.nationality,
    phoneNumber: profile.phoneNumber,
    passportNumber: profile.passportNumber,
    passportExpiryDate: toIso(profile.passportExpiryDate),
    prcLicenseNumber: profile.prcLicenseNumber,
    prcLicenseExpiryDate: toIso(profile.prcLicenseExpiryDate),
    qualification: profile.qualification,
    specialization: profile.specialization,
    yearsExperience: profile.yearsExperience,
    languageLevel: profile.languageLevel,
    languageCertificateType: profile.languageCertificateType,
    recognitionStatus: profile.recognitionStatus,
    adaptationMeasureRequired: profile.adaptationMeasureRequired,
    preferredRegion: profile.preferredRegion,
    availableFrom: toIso(profile.availableFrom),
    completeness: computeCompleteness(profile),
  };
}

function toDocumentResponse(document: Document): DocumentResponse {
  return {
    id: document.id,
    type: document.type,
    status: document.status,
    fileUrl: document.fileUrl,
    expiresAt: toIso(document.expiresAt),
    rejectionReason: document.rejectionReason,
  };
}

@Injectable()
export class NurseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accountLifecycle: AccountLifecycleService,
  ) {}

  async getProfile(userId: string): Promise<NurseProfileResponse> {
    const profile = await this.prisma.nurseProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Profile not yet created.');
    }
    return toProfileResponse(profile);
  }

  // PATCH-Semantik passend zum Onboarding-Wizard (UX-Spec Abschnitt 2.1):
  // jeder Wizard-Schritt speichert seinen Teil als Draft, daher Upsert statt
  // striktem Update. Pflichtfelder bleiben firstName/lastName (Schritt 1),
  // alles andere ist optional und wird vom Frontend kumulativ mitgesendet.
  async updateProfile(
    userId: string,
    dto: UpdateNurseProfileDto,
  ): Promise<NurseProfileResponse> {
    const existing = await this.prisma.nurseProfile.findUnique({
      where: { userId },
    });

    const data = {
      firstName: dto.firstName,
      lastName: dto.lastName,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
      nationality: dto.nationality ?? null,
      phoneNumber: dto.phoneNumber ?? null,
      passportNumber: dto.passportNumber ?? null,
      passportExpiryDate: dto.passportExpiryDate
        ? new Date(dto.passportExpiryDate)
        : null,
      prcLicenseNumber: dto.prcLicenseNumber ?? null,
      prcLicenseExpiryDate: dto.prcLicenseExpiryDate
        ? new Date(dto.prcLicenseExpiryDate)
        : null,
      qualification: dto.qualification ?? null,
      specialization: dto.specialization ?? null,
      yearsExperience: dto.yearsExperience ?? null,
      languageLevel: dto.languageLevel ?? null,
      languageCertificateType: dto.languageCertificateType ?? null,
      ...(dto.recognitionStatus !== undefined && {
        recognitionStatus: dto.recognitionStatus,
      }),
      ...(dto.adaptationMeasureRequired !== undefined && {
        adaptationMeasureRequired: dto.adaptationMeasureRequired,
      }),
      preferredRegion: dto.preferredRegion ?? null,
      availableFrom: dto.availableFrom ? new Date(dto.availableFrom) : null,
    };

    const profile = await this.prisma.nurseProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });

    // Jede Pflegekraft hat genau eine Vermittlungs-Akte (Backend-Spec
    // Abschnitt 2) — wird beim ersten Profil-Save als `draft` angelegt.
    await this.prisma.case.upsert({
      where: { nurseProfileId: profile.id },
      update: {},
      create: { nurseProfileId: profile.id, status: 'draft' },
    });

    if (existing) {
      await this.auditProfileChanges(userId, existing, profile);
    }

    return toProfileResponse(profile);
  }

  // Daten-Update-Regeln (06-meta-spec-datenschutz-business.md Abschnitt 2.4):
  // Namensänderung nach der Erstverifikation erfordert eine erneute
  // Bestätigung (gleiches Double-Opt-In wie bei der E-Mail-Änderung); alle
  // übrigen Felder sind frei änderbar. Jede Änderung wird protokolliert.
  private async auditProfileChanges(
    userId: string,
    before: NurseProfile,
    after: NurseProfile,
  ): Promise<void> {
    const trackedFields: Array<keyof NurseProfile> = [
      'firstName',
      'lastName',
      'dateOfBirth',
      'nationality',
      'phoneNumber',
      'passportNumber',
      'passportExpiryDate',
      'prcLicenseNumber',
      'prcLicenseExpiryDate',
      'qualification',
      'specialization',
      'yearsExperience',
      'languageLevel',
      'languageCertificateType',
      'recognitionStatus',
      'adaptationMeasureRequired',
      'preferredRegion',
      'availableFrom',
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

    const nameChanged =
      before.firstName !== after.firstName ||
      before.lastName !== after.lastName;
    if (nameChanged) {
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

  // Status-Transition `draft` → `submitted` (Backend-Spec Abschnitt 3): der
  // erste Dokument-Upload markiert den Abschluss des Onboarding-Wizards und
  // gibt den Case zur Operator-Prüfung frei.
  async addDocument(
    userId: string,
    dto: UploadDocumentDto,
  ): Promise<DocumentResponse> {
    const profile = await this.prisma.nurseProfile.findUnique({
      where: { userId },
      include: { case: true },
    });
    if (!profile) {
      throw new BadRequestException(
        'Complete your profile before uploading documents.',
      );
    }

    const document = await this.prisma.document.create({
      data: {
        nurseProfileId: profile.id,
        type: dto.type,
        fileUrl: dto.fileUrl,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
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
            actorId: userId,
            note: 'First document submitted during onboarding.',
          },
        }),
      ]);
    }

    return toDocumentResponse(document);
  }

  async getCaseStatus(userId: string): Promise<CaseStatusResponse> {
    const profile = await this.prisma.nurseProfile.findUnique({
      where: { userId },
      include: { case: true },
    });
    if (!profile?.case) {
      throw new NotFoundException('No case found yet.');
    }
    return {
      caseId: profile.case.id,
      status: profile.case.status,
      updatedAt: profile.case.updatedAt.toISOString(),
    };
  }
}
