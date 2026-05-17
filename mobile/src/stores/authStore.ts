import { create } from 'zustand';
import { fetchMe, loginRequest } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import { clearStoredToken, getStoredToken, setStoredToken } from '../storage/token';
import type { User } from '../types/auth';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  token: string | null;
  user: User | null;
  error: string | null;
  bootstrap: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  token: null,
  user: null,
  error: null,

  bootstrap: async () => {
    set({ status: 'loading', error: null });
    const token = await getStoredToken();
    if (!token) {
      set({ status: 'unauthenticated', token: null, user: null });
      return;
    }
    try {
      const user = await fetchMe(token);
      set({ status: 'authenticated', token, user });
    } catch {
      await clearStoredToken();
      set({ status: 'unauthenticated', token: null, user: null });
    }
  },

  login: async (username, password) => {
    set({ error: null });
    const trimmed = username.trim();
    if (!trimmed || !password) {
      set({ error: 'Username and password are required' });
      return;
    }
    try {
      const { token, userId, username: name } = await loginRequest(trimmed, password);
      await setStoredToken(token);
      const user: User = { userId, username: name };
      set({ status: 'authenticated', token, user, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      set({ error: message, status: 'unauthenticated', token: null, user: null });
    }
  },

  logout: async () => {
    await clearStoredToken();
    set({ status: 'unauthenticated', token: null, user: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

setUnauthorizedHandler(() => {
  const { logout, status } = useAuthStore.getState();
  if (status === 'authenticated') {
    void logout();
  }
});
