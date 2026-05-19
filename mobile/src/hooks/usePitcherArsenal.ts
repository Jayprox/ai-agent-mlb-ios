import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../api/client';

export type ArsenalPitch = {
  abbr: string;
  type: string;
  pct: number;
  velo?: string | null;
  prevVelo?: number | null;
  whiffPct?: number | null;
  ba?: string | null;
  slg?: string | null;
  color: string;
};

export type PitcherArsenalData = {
  arsenal: ArsenalPitch[];
  pitcherStats?: {
    swStrPct?: number | null;
    oSwingPct?: number | null;
    fStrikePct?: number | null;
    barrelPct?: number | null;
    hardHitPct?: number | null;
    xwOBAAllowed?: number | null;
  } | null;
  source?: string;
  season?: number;
};

export function usePitcherArsenal(pitcherId: string | number | undefined | null) {
  return useQuery({
    queryKey: ['arsenal', pitcherId],
    queryFn: () =>
      apiRequest<PitcherArsenalData>(`/api/arsenal/${pitcherId}`, {
        skipAuthRedirect: true,
      }),
    enabled: pitcherId != null && pitcherId !== '',
    staleTime: 6 * 60 * 60_000,
    retry: 0, // backend already retries Savant internally (current → prev season); no value in a mobile-level retry
  });
}
