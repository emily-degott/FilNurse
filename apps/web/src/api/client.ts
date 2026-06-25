import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';
import { useAuthStore } from '../auth/auth.store';
import { useViewAsStore } from '../auth/viewAs.store';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retried?: boolean })
      | undefined;

    const isAuthRoute = originalRequest?.url?.startsWith('/auth/');
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retried || isAuthRoute) {
      throw error;
    }

    // Während einer Impersonation darf ein 401 (abgelaufenes Vorschau-Token,
    // 30 min TTL) NICHT über das normale Refresh-Cookie "repariert" werden —
    // das würde transparent die eigene Operator-Session wiederherstellen.
    // Statt dessen: Vorschau beenden und den Nutzer informieren.
    const viewAs = useViewAsStore.getState();
    if (viewAs.active && viewAs.type !== 'public') {
      viewAs.deactivate();
      toast.error('Vorschau abgelaufen, zurück zur Admin-Ansicht.');
      throw error;
    }

    originalRequest._retried = true;
    refreshPromise ??= useAuthStore.getState().refresh();
    const newAccessToken = await refreshPromise;
    refreshPromise = null;

    if (!newAccessToken) {
      useAuthStore.getState().clear();
      throw error;
    }

    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
    return apiClient(originalRequest);
  },
);
