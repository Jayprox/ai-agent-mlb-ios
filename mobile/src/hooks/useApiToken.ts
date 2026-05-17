import { useAuthStore } from '../stores/authStore';

/** JWT for authenticated API calls (TanStack Query fetchers, etc.) */
export function useApiToken(): string | null {
  return useAuthStore((s) => s.token);
}
