export type PitchMatchup = {
  avg: string;
  whiff: string | null;
  slg?: string;
  good: boolean | null;
  note: string;
};

export function computePitchMatchupGood(
  avg: string | undefined,
  whiff: string | null | undefined
): boolean | null {
  const a = parseFloat(avg ?? '') || 0;
  const w = parseFloat(String(whiff ?? '').replace('%', '')) || 0;
  if (a >= 0.28 && w < 25) return true;
  if (a <= 0.215 || w >= 35) return false;
  return null;
}

export function computePitchMatchupNote(
  abbr: string,
  avg: string | undefined,
  whiff: string | null | undefined
): string {
  const a = parseFloat(avg ?? '') || 0;
  const w = parseFloat(String(whiff ?? '').replace('%', '')) || 0;
  if (a >= 0.3 && w < 20) return `Elite contact vs ${abbr}`;
  if (a >= 0.28) return `Solid contact rate vs ${abbr}`;
  if (a <= 0.18 || w >= 40) return `Severe weakness vs ${abbr} — high K exposure`;
  if (a <= 0.215) return `Weak contact vs ${abbr}`;
  if (w >= 30) return `High whiff rate (${whiff}) — chases out of zone`;
  return `Average results vs ${abbr}`;
}

type RawSplit = {
  avg?: string;
  whiff?: string | null;
  slg?: string;
  good?: boolean | null;
  note?: string;
};

export function normalizePitchMatchup(
  abbr: string,
  rawVs: string | number | RawSplit | PitchMatchup | undefined
): PitchMatchup | null {
  if (rawVs == null) return null;
  if (typeof rawVs === 'string' || typeof rawVs === 'number') {
    const avg = `${rawVs}`;
    return {
      avg,
      whiff: null,
      good: computePitchMatchupGood(avg, null),
      note: computePitchMatchupNote(abbr, avg, null),
    };
  }
  if (typeof rawVs === 'object') {
    if (rawVs.good != null && rawVs.note) {
      return {
        avg: rawVs.avg ?? '.000',
        whiff: rawVs.whiff ?? null,
        slg: rawVs.slg,
        good: rawVs.good,
        note: rawVs.note,
      };
    }
    const avg = rawVs.avg ?? '.000';
    const whiff = rawVs.whiff ?? null;
    return {
      avg,
      whiff,
      slg: rawVs.slg,
      good: computePitchMatchupGood(avg, whiff),
      note: computePitchMatchupNote(abbr, avg, whiff),
    };
  }
  return null;
}
