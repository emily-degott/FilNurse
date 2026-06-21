import type { UserRole } from './auth.store';

export function roleHome(role: UserRole): string {
  switch (role) {
    case 'NURSE':
      return '/nurse';
    case 'HOSPITAL_ADMIN':
      return '/hospital';
    case 'OPERATOR':
      return '/operator';
    case 'AGENCY_ADMIN':
      return '/agency';
  }
}
