import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangeEmailDto } from './dto/change-email.dto';
import { DeleteUnverifiedAccountDto } from './dto/delete-unverified-account.dto';
import { AuthResponse } from './types/auth-response.type';
import { AuthTokens } from './types/auth-tokens.type';
import { RegisterResponse } from './types/register-response.type';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { RequestUser } from './jwt.strategy';

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_PATH = '/auth';

// Das e2e-Suite registriert pro Lauf mehr als 3 Accounts von derselben IP;
// das reale 3/Stunde-Limit (Account-Hygiene-Spec Abschnitt 2.1) gilt nur
// außerhalb von Tests, damit `npm run test:e2e` wiederholbar bleibt.
const UNAUTHENTICATED_WRITE_THROTTLE =
  process.env.NODE_ENV === 'test'
    ? { default: { limit: 1000, ttl: 3_600_000 } }
    : { default: { limit: 3, ttl: 3_600_000 } };

// Brute-Force-Schutz für Login: großzügiger als die Account-Hygiene-Limits
// oben (ein Nutzer darf sein Passwort mehrfach vertippen), aber deutlich
// strenger als das globale 60/Min-Default.
const LOGIN_THROTTLE =
  process.env.NODE_ENV === 'test'
    ? { default: { limit: 1000, ttl: 60_000 } }
    : { default: { limit: 10, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Account-Hygiene (06-meta-spec-datenschutz-business.md Abschnitt 2.1):
  // max. 3 Registrierungen pro IP pro Stunde.
  @Throttle(UNAUTHENTICATED_WRITE_THROTTLE)
  @Post('register')
  async register(@Body() dto: RegisterDto): Promise<RegisterResponse> {
    return this.authService.register(dto);
  }

  @Get('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  async verifyEmail(@Query('token') token?: string): Promise<void> {
    if (!token) {
      throw new BadRequestException('Missing verification token');
    }
    await this.authService.verifyEmail(token);
  }

  @Throttle(LOGIN_THROTTLE)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const tokens = await this.authService.login(dto);
    this.setRefreshCookie(res, tokens);
    return this.toPublicResponse(tokens);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    const rawRefreshToken = this.readRefreshCookie(req);
    if (!rawRefreshToken) {
      this.clearRefreshCookie(res);
      throw new UnauthorizedException('Missing refresh token');
    }
    const tokens = await this.authService.refresh(rawRefreshToken);
    this.setRefreshCookie(res, tokens);
    return this.toPublicResponse(tokens);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const rawRefreshToken = this.readRefreshCookie(req);
    await this.authService.logout(rawRefreshToken);
    this.clearRefreshCookie(res);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<void> {
    await this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.authService.resetPassword(dto);
  }

  // Löschung vor Login: ermöglicht das Entfernen eines nie verifizierten
  // Kontos, ohne dass ein Login möglich wäre. Throttled wie register, da
  // unauthentifiziert.
  @Throttle(UNAUTHENTICATED_WRITE_THROTTLE)
  @Delete('account/unverified')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUnverifiedAccount(
    @Body() dto: DeleteUnverifiedAccountDto,
  ): Promise<void> {
    await this.authService.deleteUnverifiedAccount(dto);
  }

  // Selbstlöschung (Art. 17 DSGVO) — 06-meta-spec-datenschutz-business.md
  // Abschnitt 1.2/3.1.
  @Delete('account')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteAccount(@CurrentUser() user: RequestUser): Promise<void> {
    await this.authService.deleteAccount(user.id);
  }

  // E-Mail-Änderung erfordert erneuten Double-Opt-In — 06-meta-spec-
  // datenschutz-business.md Abschnitt 2.4.
  @Patch('email')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async changeEmail(
    @CurrentUser() user: RequestUser,
    @Body() dto: ChangeEmailDto,
  ): Promise<void> {
    await this.authService.changeEmail(user.id, dto);
  }

  private readRefreshCookie(req: Request): string | undefined {
    const cookies = req.cookies as Record<string, string> | undefined;
    return cookies?.[REFRESH_COOKIE_NAME];
  }

  private setRefreshCookie(res: Response, tokens: AuthTokens): void {
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: REFRESH_COOKIE_PATH,
      expires: tokens.refreshTokenExpiresAt,
    });
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
  }

  private toPublicResponse(tokens: AuthTokens): AuthResponse {
    return { accessToken: tokens.accessToken, user: tokens.user };
  }
}
