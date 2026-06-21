import { apiClient } from './client';

export type UserRole = 'NURSE' | 'HOSPITAL_ADMIN' | 'OPERATOR';
export type UserStatus = 'active' | 'suspended' | 'deleted';

export interface InactiveUserItem {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  lastActiveAt: string | null;
  createdAt: string;
}

export async function getInactiveUsers(days?: number): Promise<InactiveUserItem[]> {
  const { data } = await apiClient.get<InactiveUserItem[]>('/operator/users/inactive', {
    params: days !== undefined ? { days } : undefined,
  });
  return data;
}

export async function updateUserStatus(
  userId: string,
  status: UserStatus,
  reason?: string,
): Promise<void> {
  await apiClient.patch(`/operator/users/${userId}/status`, { status, reason });
}
