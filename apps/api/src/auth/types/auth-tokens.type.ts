import { AuthResponse } from './auth-response.type';

// Interner Rückgabetyp der AuthService-Methoden — enthält den Klartext-
// Refresh-Token, damit der Controller ihn als httpOnly-Cookie setzen kann.
// Darf niemals direkt als HTTP-Response-Body verwendet werden (siehe
// AuthResponse für den öffentlichen Body ohne refreshToken).
export interface AuthTokens extends AuthResponse {
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}
