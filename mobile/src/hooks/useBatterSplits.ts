import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/client';

export type BatterSplitPitch = {
  avg: string;
  whiff: string;
  slg?: string;
  pitches?: number;
};

export function useBatterSplits(batterId: string | number | undefined | null) {
  return useQuery({
    queryKey: ['batter-splits', batterId],
    queryFn: () =>
      apiRequest<{ splits?: Record<string, BatterSplitPitch> }>(
        `/api/splits/${batterId}`,
        { skipAuthRedirect: true }
      ),
    enabled: batterId != null && batterId !== '',
    staleTime: 6 * 60 * 60_000,
    retry: 1,
  });
}
