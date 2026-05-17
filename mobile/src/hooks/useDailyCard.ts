import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/client';

export type DailyCardResponse = {
  card?: string;
  date?: string;
  gamesAnalyzed?: number;
  generatedAt?: string;
  cap?: { calls?: number; remaining?: number; date?: string };
  status?: number | string;
  error?: string;
  detail?: string;
};

export function useDailyCard() {
  return useQuery({
    queryKey: ['daily-card'],
    queryFn: async () => {
      const data = await apiRequest<DailyCardResponse>('/api/daily-card', {
        skipAuthRedirect: true,
      });
      return data;
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
