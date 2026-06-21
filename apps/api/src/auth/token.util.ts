import { randomBytes, createHash } from 'crypto';

// Refresh- und Passwort-Reset-Token sind selbst hochentropisch (32 Byte
// Zufall) — ein schneller SHA-256-Hash für die Speicherung reicht hier aus
// (kein bcrypt-Aufwand nötig wie bei Nutzer-Passwörtern).
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('hex');
}

export function hashOpaqueToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
