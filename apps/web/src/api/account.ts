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

export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post('/auth/forgot-password', { email });
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await apiClient.post('/auth/reset-password', { token, newPassword });
}
