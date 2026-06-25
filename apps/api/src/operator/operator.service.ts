import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AccountLifecycleService } from '../account/account-lifecycle.service';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { UpdateCaseStatusDto } from './dto/update-case-status.dto';
import { UpdateMatchStatusDto } from './dto/update-match-status.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import {
  AuditLogEntry,
  CaseStatusUpdateResponse,
  DocumentReviewResponse,
  HospitalListItem,
  ImpersonationResponse,
  InactiveUserItem,
  OperatorCaseItem,
  OperatorInvoiceItem,
  OperatorMatchItem,
  ReviewQueueItem,
  UserStatusUpdateResponse,
} from './types/operator.types';

const IMPERSONATION_TTL = '30m';

@Injectable()
export class OperatorService {
  constructor(
    private readonly accountLifecycle: AccountLifecycleService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  // Review-Queue (UX-Spec 2.3): Dokumente, deren Case bereits zur Prüfung
  // eingereicht ist (submitted/in_review) und die noch eine Operator-
  // Entscheidung brauchen. Drafts werden bewusst ausgeblendet — die Queue
  // ist für eingereichte, nicht für noch in Arbeit befindliche Cases.
  async getReviewQueue(): Promise<ReviewQueueItem[]> {
    const documents = await this.prisma.document.findMany({
      where: {
        status: { in: ['pending_review', 'resubmitted'] },
        nurseProfile: { case: { status: { in: ['submitted', 'in_review'] } } },
      },
      include: { nurseProfile: { include: { case: true } } },
      orderBy: { createdAt: 'asc' },
    });
    return documents
      .filter((document) => document.nurseProfile.case)
      .map((document) => ({
        documentId: document.id,
        caseId: document.nurseProfile.case!.id,
        nurseFullName: `${document.nurseProfile.firstName} ${document.nurseProfile.lastName}`,
        documentType: document.type,
        status: document.status,
        submittedAt: document.createdAt.toISOString(),
      }));
  }

  async reviewDocument(
    documentId: string,
    dto: ReviewDocumentDto,
    actorId: string,
  ): Promise<DocumentReviewResponse> {
    const existing = await this.prisma.document.findUnique({
      where: { id: documentId },
    });
    if (!existing) {
      throw new NotFoundException('Dokument nicht gefunden.');
    }

    const updated = await this.prisma.document.update({
      where: { id: documentId },
      data: {
        status: dto.status,
        rejectionReason:
          dto.status === 'rejected' ? (dto.rejectionReason ?? null) : null,
      },
    });

    await this.notifyAgencyOfDocumentReview(updated.agencyId, {
      documentId: updated.id,
      documentType: updated.type,
      status: updated.status,
      rejectionReason: updated.rejectionReason,
      actorId,
    });

    return {
      documentId: updated.id,
      status: updated.status,
      rejectionReason: updated.rejectionReason,
    };
  }

  // Operator hat laut Backend-Spec Abschnitt 4 Override-Rechte für alle
  // Statuswechsel (kein State-Machine-Gate nötig) — DTO validiert nur, dass
  // der Zielwert ein gültiger CaseStatus ist.
  async updateCaseStatus(
    caseId: string,
    dto: UpdateCaseStatusDto,
    actorId: string,
  ): Promise<CaseStatusUpdateResponse> {
    const existing = await this.prisma.case.findUnique({
      where: { id: caseId },
    });
    if (!existing) {
      throw new NotFoundException('Case nicht gefunden.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: { status: dto.status },
      });
      await tx.statusEvent.create({
        data: {
          caseId,
          fromStatus: existing.status,
          toStatus: dto.status,
          actorId,
          note: dto.note ?? null,
        },
      });
      return updatedCase;
    });

    await this.notifyAgencyOfCaseStatusChange(updated.agencyId, {
      caseId: updated.id,
      status: updated.status,
    });

    return {
      caseId: updated.id,
      status: updated.status,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async getAuditLog(caseId: string): Promise<AuditLogEntry[]> {
    const events = await this.prisma.statusEvent.findMany({
      where: { caseId },
      orderBy: { createdAt: 'asc' },
    });
    return events.map((event) => ({
      id: event.id,
      fromStatus: event.fromStatus,
      toStatus: event.toStatus,
      actorId: event.actorId,
      note: event.note,
      createdAt: event.createdAt.toISOString(),
    }));
  }

  // Benachrichtigt alle AGENCY_ADMIN-User der betroffenen Agentur — eine
  // Agentur kann mehrere User haben (Agency.users: User[]), daher kein
  // Single-User-Lookup.
  private async notifyAgencyOfDocumentReview(
    agencyId: string | null,
    payload: {
      documentId: string;
      documentType: string;
      status: string;
      rejectionReason: string | null;
      actorId: string;
    },
  ): Promise<void> {
    if (!agencyId) return;
    const recipients = await this.prisma.user.findMany({
      where: { agencyId, role: 'AGENCY_ADMIN', status: 'active' },
      select: { id: true },
    });
    await this.prisma.notification.createMany({
      data: recipients.map((recipient) => ({
        userId: recipient.id,
        type: 'document_status_changed',
        payload,
      })),
    });
  }

  private async notifyAgencyOfCaseStatusChange(
    agencyId: string | null,
    payload: { caseId: string; status: string },
  ): Promise<void> {
    if (!agencyId) return;
    const recipients = await this.prisma.user.findMany({
      where: { agencyId, role: 'AGENCY_ADMIN', status: 'active' },
      select: { id: true },
    });
    await this.prisma.notification.createMany({
      data: recipients.map((recipient) => ({
        userId: recipient.id,
        type: 'case_status_changed',
        payload,
      })),
    });
  }

  // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.2).
  async getInactiveUsers(days?: number): Promise<InactiveUserItem[]> {
    const users = await this.accountLifecycle.getInactiveUsers(days);
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      lastActiveAt: user.lastActiveAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
    }));
  }

  // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.3).
  async updateUserStatus(
    targetUserId: string,
    dto: UpdateUserStatusDto,
    actorId: string,
  ): Promise<UserStatusUpdateResponse> {
    const user = await this.accountLifecycle.updateUserStatus(
      targetUserId,
      dto.status,
      actorId,
      dto.reason,
    );
    return {
      id: user.id,
      status: user.status,
      deletedAt: user.deletedAt?.toISOString() ?? null,
    };
  }

  // Operator-Übersicht über alle Kliniken (RA-8042-Pivot: reine Stammdaten,
  // keine NurseProfile-Felder).
  async listHospitals(): Promise<HospitalListItem[]> {
    const hospitals = await this.prisma.hospitalProfile.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return hospitals.map((hospital) => ({
      id: hospital.id,
      name: hospital.name,
      city: hospital.city,
      federalState: hospital.federalState,
      agencyId: hospital.agencyId,
      adminUserId: hospital.userId,
      createdAt: hospital.createdAt.toISOString(),
    }));
  }

  // Token-Impersonation (kein Proxy-Layer): alle bestehenden Endpunkte
  // funktionieren unverändert, weil das Token mit denselben Claims und
  // demselben JWT_SECRET signiert wird wie ein regulärer Login-Token —
  // nur kürzer gültig und mit isImpersonation-Claim markiert.
  async impersonate(
    targetUserId: string,
    operatorId: string,
  ): Promise<ImpersonationResponse> {
    const target = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!target) {
      throw new NotFoundException('Nutzer nicht gefunden.');
    }
    if (target.role === 'OPERATOR') {
      throw new ForbiddenException(
        'Operator-Accounts können nicht imitiert werden.',
      );
    }
    if (target.status !== 'active') {
      throw new ForbiddenException('Nutzer ist nicht aktiv.');
    }

    const accessToken = this.jwtService.sign(
      {
        sub: target.id,
        email: target.email,
        role: target.role,
        agencyId: target.agencyId,
        isImpersonation: true,
        impersonatedBy: operatorId,
      },
      { expiresIn: IMPERSONATION_TTL },
    );

    await this.accountLifecycle.writeAuditLog({
      userId: target.id,
      actorId: operatorId,
      action: 'operator.impersonation.started',
    });

    return {
      accessToken,
      user: {
        id: target.id,
        email: target.email,
        role: target.role,
        agencyId: target.agencyId,
      },
    };
  }

  // Operator-Übersicht über alle Cases agentur-übergreifend.
  async listCases(): Promise<OperatorCaseItem[]> {
    const cases = await this.prisma.case.findMany({
      include: { nurseProfile: true },
      orderBy: { createdAt: 'desc' },
    });
    return cases.map((caseRecord) => ({
      id: caseRecord.id,
      candidateName: `${caseRecord.nurseProfile.firstName} ${caseRecord.nurseProfile.lastName}`,
      status: caseRecord.status,
      agencyId: caseRecord.agencyId,
      createdAt: caseRecord.createdAt.toISOString(),
      updatedAt: caseRecord.updatedAt.toISOString(),
    }));
  }

  // Plattformweite Rechnungsübersicht (Schritt 2/3) — einzige Rolle mit
  // agentur-übergreifendem Überblick, analog zu listHospitals/listCases.
  async listInvoices(): Promise<OperatorInvoiceItem[]> {
    const invoices = await this.prisma.invoice.findMany({
      include: { agency: true, hospital: true },
      orderBy: { createdAt: 'desc' },
    });
    return invoices.map((invoice) => ({
      id: invoice.id,
      agencyId: invoice.agencyId,
      agencyName: invoice.agency.name,
      hospitalName: invoice.hospital?.name ?? null,
      number: invoice.number,
      status: invoice.status,
      amountEur: invoice.amountEur.toString(),
      dueDate: invoice.dueDate?.toISOString() ?? null,
      createdAt: invoice.createdAt.toISOString(),
    }));
  }

  // Plattformweite Match-Übersicht (Schritt 4) — Operator sieht jeden
  // Vorschlag jeder Agentur, unabhängig von Kooperationsbeziehungen.
  async listMatches(): Promise<OperatorMatchItem[]> {
    const matches = await this.prisma.match.findMany({
      include: {
        hospitalProfile: true,
        case: { include: { nurseProfile: true, agency: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return matches.map((match) => ({
      id: match.id,
      caseId: match.caseId,
      candidateName: `${match.case.nurseProfile.firstName} ${match.case.nurseProfile.lastName}`,
      caseStatus: match.case.status,
      agencyId: match.case.agencyId,
      agencyName: match.case.agency?.name ?? null,
      hospitalName: match.hospitalProfile.name,
      status: match.status,
      createdAt: match.createdAt.toISOString(),
      updatedAt: match.updatedAt.toISOString(),
    }));
  }

  // Operator hat Override-Rechte für jeden Match-Status (Backend-Spec
  // Abschnitt 4, analog zu updateCaseStatus) — annehmen/ablehnen ist nur für
  // tatsächlich vorgeschlagene Matches sinnvoll.
  async updateMatchStatus(
    matchId: string,
    dto: UpdateMatchStatusDto,
  ): Promise<OperatorMatchItem> {
    const existing = await this.prisma.match.findUnique({
      where: { id: matchId },
    });
    if (!existing) {
      throw new NotFoundException('Match nicht gefunden.');
    }
    if (existing.status !== 'proposed') {
      throw new ForbiddenException(
        'Nur vorgeschlagene Matches können angenommen oder abgelehnt werden.',
      );
    }

    const match = await this.prisma.match.update({
      where: { id: matchId },
      data: { status: dto.status },
      include: {
        hospitalProfile: true,
        case: { include: { nurseProfile: true, agency: true } },
      },
    });
    return {
      id: match.id,
      caseId: match.caseId,
      candidateName: `${match.case.nurseProfile.firstName} ${match.case.nurseProfile.lastName}`,
      caseStatus: match.case.status,
      agencyId: match.case.agencyId,
      agencyName: match.case.agency?.name ?? null,
      hospitalName: match.hospitalProfile.name,
      status: match.status,
      createdAt: match.createdAt.toISOString(),
      updatedAt: match.updatedAt.toISOString(),
    };
  }
}
