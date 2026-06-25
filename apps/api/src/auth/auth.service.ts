import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MailerService } from '../mailer/mailer.service';
import { AccountLifecycleService } from '../account/account-lifecycle.service';
import { generateOpaqueToken, hashOpaqueToken } from './token.util';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangeEmailDto } from './dto/change-email.dto';
import { DeleteUnverifiedAccountDto } from './dto/delete-unverified-account.dto';
import { AuthTokens } from './types/auth-tokens.type';
import { RegisterResponse } from './types/register-response.type';
import { User } from '../../generated/prisma/client';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly mailerService: MailerService,
    private readonly accountLifecycle: AccountLifecycleService,
  ) {}

  // Double-Opt-In (05-meta-spec-recruitment-process.md Abschnitt 4.3):
  // Registrierung legt den User unverifiziert an und gibt KEINE Tokens aus —
  // erst nach Bestätigung der E-Mail (verifyEmail) kann sich der User
  // einloggen. Das ändert das bisherige Auto-Login-Verhalten bewusst.
  async register(dto: RegisterDto): Promise<RegisterResponse> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { email: dto.email, passwordHash, role: 'HOSPITAL_ADMIN' },
    });

    const rawToken = await this.sendVerificationEmail(user.id, user.email);

    return {
      email: user.email,
      message:
        'Bitte bestätige deine E-Mail-Adresse, um dein Konto zu aktivieren.',
      // P0-Fix: außerhalb von production den Klartext-Token direkt in der
      // Response zurückgeben, damit der Double-Opt-In-Flow auch ohne
      // Terminal-Zugriff auf die Ethereal-Preview testbar ist.
      ...(process.env.NODE_ENV !== 'production' && {
        verificationToken: rawToken,
      }),
    };
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'E-Mail-Adresse noch nicht bestätigt. Bitte prüfe dein Postfach.',
      );
    }
    // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.3):
    // gesperrte/gelöschte Accounts erhalten eine klare Fehlermeldung statt
    // eines generischen Login-Fehlers.
    if (user.status === 'suspended') {
      throw new UnauthorizedException('Dieses Konto wurde gesperrt.');
    }
    if (user.status === 'deleted') {
      throw new UnauthorizedException('Dieses Konto wurde gelöscht.');
    }

    await this.accountLifecycle.touchLastActive(user.id);
    return this.issueTokens(user);
  }

  // Selbstlöschung (Art. 17 DSGVO) — 06-meta-spec-datenschutz-business.md
  // Abschnitt 1.2: Soft Delete, kein sofortiges Hard-Delete.
  async deleteAccount(userId: string): Promise<void> {
    await this.accountLifecycle.softDeleteAccount(userId);
  }

  // Löschung vor Login: ein nie verifiziertes Konto hat keine gültige
  // Session, daher Identitätsnachweis per Passwort statt JWT. Verifizierte
  // Konten bleiben bewusst ausgeschlossen — die laufen über den
  // authentifizierten Soft-Delete-Pfad (deleteAccount).
  async deleteUnverifiedAccount(
    dto: DeleteUnverifiedAccountDto,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user.emailVerified) {
      throw new BadRequestException(
        'Dieses Konto ist bereits verifiziert. Bitte melde dich an, um es zu löschen.',
      );
    }
    await this.prisma.user.delete({ where: { id: user.id } });
  }

  // E-Mail-Änderung ist laut 06-meta-spec-datenschutz-business.md
  // Abschnitt 2.4 nur mit erneutem Double-Opt-In möglich: die neue Adresse
  // wird sofort übernommen, der Account aber bis zur Bestätigung wie bei der
  // Erstregistrierung gesperrt (emailVerified=false).
  async changeEmail(userId: string, dto: ChangeEmailDto): Promise<void> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.newEmail },
    });
    if (existing && existing.id !== userId) {
      throw new ConflictException('Email already registered');
    }

    const previous = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    await this.prisma.user.update({
      where: { id: userId },
      data: { email: dto.newEmail },
    });

    await this.accountLifecycle.triggerReverification(userId, dto.newEmail);
    await this.accountLifecycle.writeAuditLog({
      userId,
      actorId: userId,
      action: 'account.email.changed',
      field: 'email',
      oldValue: previous.email,
      newValue: dto.newEmail,
    });
  }

  private async sendVerificationEmail(
    userId: string,
    email: string,
  ): Promise<string> {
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
    return rawToken;
  }

  async verifyEmail(token: string): Promise<void> {
    const tokenHash = hashOpaqueToken(token);
    const stored = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
    });

    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: stored.userId },
        data: { emailVerified: true },
      }),
      this.prisma.emailVerificationToken.update({
        where: { id: stored.id },
        data: { usedAt: new Date() },
      }),
    ]);
  }

  async refresh(rawRefreshToken: string): Promise<AuthTokens> {
    const tokenHash = hashOpaqueToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Rotation: das verwendete Token wird sofort revoked, ein neues Paar
    // ausgestellt. Verhindert Replay eines bereits eingelösten Tokens.
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(stored.user);
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) {
      return;
    }
    const tokenHash = hashOpaqueToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  // Antwortet absichtlich immer gleich, unabhängig davon ob die E-Mail
  // existiert (keine Enumeration).
  async forgotPassword(dto: ForgotPasswordDto): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      return;
    }

    const rawToken = generateOpaqueToken();
    const ttlMinutes = Number(process.env.PASSWORD_RESET_TTL_MINUTES ?? 60);
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashOpaqueToken(rawToken),
        expiresAt: new Date(Date.now() + ttlMinutes * 60_000),
      },
    });

    const webOrigin =
      process.env.FRONTEND_URL?.split(',')[0]?.trim().replace(/\/+$/, '') ??
      'http://localhost:5173';
    const resetUrl = `${webOrigin}/reset-password?token=${rawToken}`;
    await this.mailerService.sendPasswordResetMail(dto.email, resetUrl);
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const tokenHash = hashOpaqueToken(dto.token);
    const stored = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: stored.userId },
        data: { passwordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: stored.id },
        data: { usedAt: new Date() },
      }),
      // Passwort-Änderung invalidiert alle bestehenden Sessions.
      this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      agencyId: user.agencyId,
    });

    const rawRefreshToken = generateOpaqueToken();
    const ttlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 30);
    const refreshTokenExpiresAt = new Date(
      Date.now() + ttlDays * 24 * 60 * 60_000,
    );

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashOpaqueToken(rawRefreshToken),
        expiresAt: refreshTokenExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      refreshTokenExpiresAt,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}
