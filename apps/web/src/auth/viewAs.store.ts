import { create } from 'zustand';
import { useAuthStore, type AuthUser } from './auth.store';
import { impersonateUser } from '../api/operator';

export type ViewAsTargetType = 'agency' | 'hospital';

type ViewAsMode =
  | { active: false }
  | { active: true; type: 'public' }
  | {
      active: true;
      type: ViewAsTargetType;
      targetName: string;
      originalToken: string;
      originalUser: AuthUser;
    };

type ViewAsState = ViewAsMode & {
  activatePublic: () => void;
  activateAs: (userId: string, type: ViewAsTargetType, targetName: string) => Promise<void>;
  deactivate: () => void;
};

// originalToken/originalUser leben nur im Zustand-Store (In-Memory), nie in
// localStorage — gleiche Konvention wie useAuthStore.accessToken.
export const useViewAsStore = create<ViewAsState>((set, get) => ({
  active: false,

  activatePublic() {
    if (get().active) get().deactivate();
    set({ active: true, type: 'public' });
  },

  async activateAs(userId, type, targetName) {
    if (get().active) get().deactivate();

    const { accessToken: originalToken, user: originalUser } = useAuthStore.getState();
    if (!originalToken || !originalUser) return;

    const { accessToken, user } = await impersonateUser(userId);
    useAuthStore.getState().setSession(accessToken, user);
    set({ active: true, type, targetName, originalToken, originalUser });
  },

  deactivate() {
    const state = get();
    if (!state.active) return;
    if (state.type !== 'public') {
      useAuthStore.getState().setSession(state.originalToken, state.originalUser);
    }
    set({ active: false });
  },
}));
