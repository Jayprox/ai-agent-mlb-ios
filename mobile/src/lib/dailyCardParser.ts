export type DailyCardSections = {
  official: string;
  bestBets: string;
  breakdown: string;
  passes: string;
  raw: string;
};

export function parseDailyCardSections(card: string): DailyCardSections {
  const raw = card ?? '';
  const getSection = (header: string): string => {
    const re = new RegExp(
      `${header}\\s*\\n([\\s\\S]*?)(?=\\n[A-Z][A-Z\\s]{2,}|$)`,
      'i'
    );
    const m = raw.match(re);
    return m?.[1]?.trim() ?? '';
  };

  return {
    official: getSection('OFFICIAL CARD'),
    bestBets: getSection('BEST BETS SUMMARY'),
    breakdown: getSection('PICK BREAKDOWN'),
    passes: getSection('PASSES'),
    raw,
  };
}

export function parseBulletLines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.replace(/^[-•*\d.]+\s*/, '').trim())
    .filter((l) => l.length > 2 && !/^[-–—]+$/.test(l));
}

export function parseOfficialPicks(officialRaw: string): string[] {
  return officialRaw
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length > 3 && !/^PASS$/i.test(l));
}

export function parsePropBlocks(breakdownRaw: string): string[] {
  return breakdownRaw
    .split(/\n(?=PROP:)/)
    .map((b) => b.trim())
    .filter((b) => b.startsWith('PROP:'));
}
