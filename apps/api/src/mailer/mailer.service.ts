import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import nodemailer, { type Transporter } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';

// Resend für echten Mailversand, sobald RESEND_API_KEY gesetzt ist (Beta-
// Launch). Ohne Key (lokale Entwicklung/CI) Ethereal-Fallback wie bisher —
// damit der Dev-Flow ohne Resend-Account weiter funktioniert.
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly resend: Resend | null;
  private readonly mailFrom: string;
  private etherealTransporterPromise: Promise<
    Transporter<SMTPTransport.SentMessageInfo>
  > | null = null;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.mailFrom =
      this.config.get<string>('MAIL_FROM') ?? 'onboarding@resend.dev';
  }

  async sendVerificationEmail(
    to: string,
    verificationUrl: string,
  ): Promise<void> {
    await this.send(
      to,
      'Bitte bestätige deine E-Mail-Adresse',
      `<p>Bitte bestätige deine E-Mail-Adresse, um dein FilNurse-Konto zu aktivieren:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p>`,
      `Bitte bestätige deine E-Mail-Adresse: ${verificationUrl}`,
    );
    this.logger.log(`Verification email sent to ${to}`);
  }

  async sendPasswordResetMail(to: string, resetUrl: string): Promise<void> {
    await this.send(
      to,
      'FilNurse – Passwort zurücksetzen',
      `<p>Du hast eine Zurücksetzung deines Passworts angefordert. Klicke auf den folgenden Link, um ein neues Passwort zu vergeben:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>Falls du das nicht warst, kannst du diese E-Mail ignorieren.</p>`,
      `Setze dein Passwort zurück: ${resetUrl}`,
    );
    this.logger.log(`Password reset email sent to ${to}`);
  }

  private async send(
    to: string,
    subject: string,
    html: string,
    text: string,
  ): Promise<void> {
    if (this.resend) {
      await this.resend.emails.send({
        from: this.mailFrom,
        to,
        subject,
        html,
        text,
      });
      return;
    }

    const transporter = await this.getEtherealTransporter();
    const info = await transporter.sendMail({
      from: '"FilNurse" <no-reply@filnurse.test>',
      to,
      subject,
      text,
      html,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      // Kein RESEND_API_KEY gesetzt (lokale Entwicklung) — Preview-URL ist
      // sonst nirgendwo sichtbar.
      console.log('📧 E-Mail Preview:', previewUrl);
    }
  }

  private async getEtherealTransporter(): Promise<
    Transporter<SMTPTransport.SentMessageInfo>
  > {
    this.etherealTransporterPromise ??= this.createEtherealTransporter();
    return this.etherealTransporterPromise;
  }

  private async createEtherealTransporter(): Promise<
    Transporter<SMTPTransport.SentMessageInfo>
  > {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  }
}
