import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';

// Lokales Testing per Ethereal (nodemailer.createTestAccount()) — echte
// Zustellung ist für diesen Build nicht gefordert ("kein echter Mailversand
// nötig"), aber der Versand läuft über einen echten SMTP-Transport statt
// nur console.log wie beim bisherigen Passwort-Reset-Stub. Der Test-Account
// wird einmal lazy erzeugt und für die Prozesslaufzeit wiederverwendet.
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private transporterPromise: Promise<
    Transporter<SMTPTransport.SentMessageInfo>
  > | null = null;

  private async getTransporter(): Promise<
    Transporter<SMTPTransport.SentMessageInfo>
  > {
    this.transporterPromise ??= this.createTransporter();
    return this.transporterPromise;
  }

  private async createTransporter(): Promise<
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

  async sendVerificationEmail(
    to: string,
    verificationUrl: string,
  ): Promise<void> {
    const transporter = await this.getTransporter();
    const info = await transporter.sendMail({
      from: '"FilNurse" <no-reply@filnurse.test>',
      to,
      subject: 'Bitte bestätige deine E-Mail-Adresse',
      text: `Bitte bestätige deine E-Mail-Adresse: ${verificationUrl}`,
      html: `<p>Bitte bestätige deine E-Mail-Adresse, um dein FilNurse-Konto zu aktivieren:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p>`,
    });
    this.logger.log(`Verification email queued for ${to}: ${verificationUrl}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      // P0-Fix: Ethereal-Konto wird dynamisch erzeugt, die Preview-URL ist
      // sonst nirgendwo sichtbar — console.log statt nur Nest-Logger, damit
      // sie im Terminal garantiert auftaucht.
      console.log('📧 E-Mail Preview:', previewUrl);
    }
  }
}
