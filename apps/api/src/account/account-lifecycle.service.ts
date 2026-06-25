import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailerService } from '../mailer/mailer.service';
import { generateOpaqueToken, hashOpaqueToken } from '../auth/token.util';
import { User, UserStatus } from '../../generated/prisma/client';

const INACTIVE_DEFAULT_DAYS = 90;

// Account-Lebenszyklus-Logik aus 06-meta-spec-datenschutz-business.md
// Abschnitt 2/3 — bewusst als eigenes, von AuthModule/NurseModule/
// HospitalModule/OperatorModule gemeinsam genutztes Modul, weil sowohl der
// Self-Service-Flow (AuthController) als auch die Profil-Update-Flows
// (Nurse-/HospitalService) und der Operator dieselben Bausteine brauchen
// (AuditLog schreiben, Re-Verifikation auslösen).
@Injectable()
export class AccountLifecycleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  async writeAuditLog(params: {
    userId: string;
    actorId?: string | null;
    action: string;
    field?: string | null;
    oldValue?: string | null;
    newValue?: string | null;
  }): Promise<void> {
    await this.prisma.accountAuditLog.create({
      data: {
        userId: params.userId,
        actorId: params.actorId ?? null,
        action: params.action,
        field: params.field ?? null,
        oldValue: params.oldValue ?? null,
        newValue: params.newValue ?? null,
      },
    });
  }

  async touchLastActive(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastActiveAt: new Date() },
    });
  }

  // Erzwingt eine erneute Bestätigung der E-Mail-Adresse — verwendet vom
  // Double-Opt-In-Mechanismus für Account-Felder, deren Änderung laut
  // 06-meta-spec-datenschutz-business.md Abschnitt 2.4 eine Re-Verifikation
  // voraussetzt (E-Mail-Änderung, Namensänderung nach Erstverifikation).
  async triggerReverification(userId: string, email: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { emailVerified: false },
    });

    const rawToken = generateOpaqueToken();
    const ttlMinutes = Number(
      process.env.EMAIL_VERIFICATION_TTL_MINUTES ?? 1440,
    );
    await this.prisma.emailVerificationToken.create({
      data: {
        userId,
        tokenHash: hashOpaqueToken(rawToken),
        expiresAt: new Date(Date.now() + ttlMinutes * 60_000),
      },
    });

    const webOrigin =
      process.env.FRONTEND_URL?.split(',')[0]?.trim().replace(/\/+$/, '') ??
      'http://localhost:5173';
    const verificationUrl = `${webOrigin}/verify-email?token=${rawToken}`;
    await this.mailerService.sendVerificationEmail(email, verificationUrl);
  }

  // Self-Service-Löschung (Art. 17 DSGVO, 06-meta-spec-datenschutz-business.md
  // Abschnitt 1.2) — Soft Delete: Daten bleiben innerhalb der Aufbewahrungs-
  // frist erhalten, ein Hard-Delete erfolgt erst über den Retention-Cron
  // (siehe hardDeleteExpiredAccounts, aktuell ein Stub).
  async softDeleteAccount(userId: string, actorId?: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { status: 'deleted', deletedAt: new Date() },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    await this.writeAuditLog({
      userId,
      actorId: actorId ?? userId,
      action: 'account.deleted',
    });
  }

  // Stub für den in 06-meta-spec-datenschutz-business.md Abschnitt 1.2
  // beschriebenen Retention-Cron: löscht Accounts endgültig, deren
  // Soft-Delete-Frist abgelaufen ist. Noch nicht an einen Scheduler
  // angebunden (kein @nestjs/schedule in diesem Build) — bewusst nur als
  // aufrufbare Methode hinterlegt, bis die Aufbewahrungsfrist final
  // entschieden ist (siehe Meta-Spec Abschnitt 1.1, ⚠️ offen).
  async hardDeleteExpiredAccounts(retentionDays: number): Promise<number> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60_000);
    const { count } = await this.prisma.user.deleteMany({
      where: { status: 'deleted', deletedAt: { lt: cutoff } },
    });
    return count;
  }

  async updateUserStatus(
    targetUserId: string,
    status: UserStatus,
    actorId: string,
    reason?: string,
  ): Promise<User> {
    const previous = await this.prisma.user.findUniqueOrThrow({
      where: { id: targetUserId },
    });

    const user = await this.prisma.user.update({
      where: { id: targetUserId },
      data: {
        status,
        deletedAt: status === 'deleted' ? new Date() : previous.deletedAt,
      },
    });

    await this.writeAuditLog({
      userId: targetUserId,
      actorId,
      action: 'account.status.changed',
      field: 'status',
      oldValue: previous.status,
      newValue: reason ? `${status} (${reason})` : status,
    });

    return user;
  }

  async getInactiveUsers(days = INACTIVE_DEFAULT_DAYS): Promise<User[]> {
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60_000);
    return this.prisma.user.findMany({
      where: {
        status: 'active',
        OR: [{ lastActiveAt: null }, { lastActiveAt: { lt: cutoff } }],
      },
      orderBy: { lastActiveAt: 'asc' },
    });
  }
}
