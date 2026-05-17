import { useCallback, useRef, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuthStore } from '../stores/authStore';

type SummaryRequest = {
  id: string;
  market?: string;
  lean?: string;
  score?: number | null;
  scoreTier?: string;
  positives?: string[];
  negatives?: string[];
  caution?: string | null;
  [key: string]: unknown;
};

function fallbackSummary(req: SummaryRequest): string {
  const positives = (req.positives ?? []).filter(Boolean).slice(0, 2);
  const caution = req.caution ? String(req.caution).trim() : '';
  if (positives.length >= 2) {
    return caution ? `${positives[0]}; ${positives[1]}. ${caution}.` : `${positives[0]}; ${positives[1]}.`;
  }
  if (positives.length === 1) {
    return caution ? `${positives[0]}. ${caution}.` : `${positives[0]}.`;
  }
  return (
    caution ||
    `${req.market ?? 'Matchup'} leans ${String(req.lean ?? 'neutral').toLowerCase()} from the current factor mix.`
  );
}

export function useCardSummaries() {
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const inFlight = useRef(new Set<string>());
  const user = useAuthStore((s) => s.user);
  const isPremium = Boolean(user?.isPremium);

  const hydrate = useCallback(
    async (requests: SummaryRequest[]) => {
      const pending = requests.filter(
        (r) => r?.id && !inFlight.current.has(r.id)
      );
      if (!pending.length) return;

      pending.forEach((r) => inFlight.current.add(r.id));
      try {
        const data = await apiRequest<{ summaries?: Record<string, string> }>(
          '/api/card-summary',
          {
            method: 'POST',
            body: JSON.stringify({
              isPremium,
              cards: pending.map(
                ({ id, market, lean, score, scoreTier, positives, negatives, caution, matchup, signals, name, hand, facingTeam, avgK3, avgIP, era, whip, umpire, umpireRating, bookLine, windFav, order }) => ({
                  id,
                  market,
                  lean,
                  score: score ?? null,
                  scoreTier: scoreTier ?? 'mid',
                  positives: positives ?? [],
                  negatives: negatives ?? [],
                  caution: caution ?? null,
                  matchup: matchup ?? null,
                  signals: signals ?? [],
                  name: name ?? null,
                  hand: hand ?? null,
                  facingTeam: facingTeam ?? null,
                  avgK3,
                  avgIP,
                  era,
                  whip,
                  umpire,
                  umpireRating,
                  bookLine,
                  windFav,
                  order,
                })
              ),
            }),
          }
        );
        setSummaries((prev) => {
          const next = { ...prev };
          pending.forEach((req) => {
            if (!next[req.id]) {
              next[req.id] =
                data?.summaries?.[req.id] ?? fallbackSummary(req);
            }
          });
          return next;
        });
      } catch {
        setSummaries((prev) => {
          const next = { ...prev };
          pending.forEach((req) => {
            if (!next[req.id]) next[req.id] = fallbackSummary(req);
          });
          return next;
        });
      } finally {
        pending.forEach((r) => inFlight.current.delete(r.id));
      }
    },
    [isPremium]
  );

  const getSummary = useCallback(
    (request: SummaryRequest | null) => {
      if (!request?.id) return null;
      return summaries[request.id] ?? null;
    },
    [summaries]
  );

  return { hydrate, getSummary, summaries };
}
