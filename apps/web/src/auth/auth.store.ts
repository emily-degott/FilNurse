import { create } from 'zustand';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { apiClient } from '../api/client';

export type UserRole = 'HOSPITAL_ADMIN' | 'OPERATOR' | 'AGENCY_ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  agencyId: string | null;
}

interface AuthResponse {
  accessToken: string;
  user: { id: string; email: string; role: UserRole };
}

interface RegisterResponse {
  email: string;
  message: string;
  verificationToken?: string;
}

interface AccessTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  agencyId: string | null;
}

// Die Rolle wird nach dem Login/Refresh aus dem JWT decodiert statt aus dem
// Response-Body übernommen — der Server-Body dient nur als Fallback, falls
// das Token-Payload-Format sich künftig ändert.
function deriveUser(
  accessToken: string,
  fallback: { id: string; email: string; role: UserRole },
): AuthUser {
  try {
    const payload = jwtDecode<AccessTokenPayload>(accessToken);
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      agencyId: payload.agencyId ?? null,
    };
  } catch {
    return { ...fallback, agencyId: null };
  }
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'ready';
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refresh: () => Promise<string | null>;
  bootstrap: () => Promise<void>;
  clear: () => void;
  // Setzt Token/User direkt, ohne API-Call — genutzt von viewAsStore beim
  // Aktivieren/Beenden der Admin-Vorschau (Token-Impersonation-Pattern).
  setSession: (accessToken: string, user: { id: string; email: string; role: UserRole }) => void;
}

function readErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    return data?.message ?? fallback;
  }
  return fallback;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  status: 'idle',
  error: null,

  async login(email, password) {
    set({ error: null });
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
      set({ accessToken: data.accessToken, user: deriveUser(data.accessToken, data.user) });
    } catch (err) {
      set({ error: readErrorMessage(err, 'Login fehlgeschlagen.') });
      throw err;
    }
  },

  async register(email, password) {
    set({ error: null });
    try {
      const { data } = await apiClient.post<RegisterResponse>('/auth/register', {
        email,
        password,
      });
      return data;
    } catch (err) {
      set({ error: readErrorMessage(err, 'Registrierung fehlgeschlagen.') });
      throw err;
    }
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      get().clear();
    }
  },

  async refresh() {
    try {
      const { data } = await apiClient.post<AuthResponse>('/auth/refresh');
      set({ accessToken: data.accessToken, user: deriveUser(data.accessToken, data.user) });
      return data.accessToken;
    } catch {
      get().clear();
      return null;
    }
  },

  async bootstrap() {
    set({ status: 'loading' });
    await get().refresh();
    set({ status: 'ready' });
  },

  clear() {
    set({ accessToken: null, user: null });
  },

  setSession(accessToken, user) {
    set({ accessToken, user: deriveUser(accessToken, user) });
  },
}));
