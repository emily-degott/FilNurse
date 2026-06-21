import type { RequestUser } from '../auth/jwt.strategy';

// Agency-Guard (03-meta-spec-backend.md Abschnitt 9.4): liefert ein
// Prisma-`where`-Fragment, das Listen-/Detail-Queries auf die Agency des
// anfragenden Users einschränkt. Hat der User keine agencyId (bestehende
// Test-User, Operator), wird kein Filter angewendet — exaktes Verhalten von
// vor dem SaaS-Pivot bleibt erhalten (explizite Rückwärtskompatibilität).
export function agencyScopeWhere(
  user: RequestUser,
): { agencyId: string } | object {
  return user.agencyId ? { agencyId: user.agencyId } : {};
}
