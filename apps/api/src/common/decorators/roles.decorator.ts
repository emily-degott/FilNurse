import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../generated/prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Marks a route with the roles allowed to access it. Enforcement happens in
 * RolesGuard (see common/guards/roles.guard.ts).
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
