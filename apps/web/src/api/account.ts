import { apiClient } from './client';

export async function deleteAccount(): Promise<void> {
  await apiClient.delete('/auth/account');
}

export async function deleteUnverifiedAccount(email: string, password: string): Promise<void> {
  await apiClient.delete('/auth/account/unverified', { data: { email, password } });
}

export async function changeEmail(newEmail: string): Promise<void> {
  await apiClient.patch('/auth/email', { newEmail });
}
