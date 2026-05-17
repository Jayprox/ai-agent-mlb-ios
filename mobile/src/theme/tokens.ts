export const colors = {
  background: '#0d0f1a',
  surface: '#161827',
  surface2: '#1e2030',
  border: '#1f2437',
  textPrimary: '#f9fafb',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  accentGreen: '#22c55e',
  accentGreenLight: '#86efac',
  accentAmber: '#fbbf24',
  accentPurple: '#a78bfa',
  accentBlue: '#38bdf8',
  accentRed: '#ef4444',
  accentIndigo: '#818cf8',
  simGreen: '#34d399',
  simAmber: '#fbbf24',
  simRed: '#f87171',
} as const;

export const radii = {
  card: 14,
  badge: 6,
  pill: 999,
  rank: 6,
  sim: 8,
} as const;

export const spacing = {
  cardPadding: 12,
  cardGap: 8,
  sectionGap: 14,
} as const;

export const typography = {
  playerName: { fontSize: 15, fontWeight: '800' as const },
  body: { fontSize: 11, fontWeight: '400' as const },
  label: { fontSize: 10, fontWeight: '700' as const },
  caption: { fontSize: 9, fontWeight: '400' as const },
  score: { fontSize: 14, fontWeight: '900' as const },
  mono: { fontFamily: 'Courier New' },
};

export function scoreColor(score: number): string {
  if (score >= 80) return colors.accentGreen;
  if (score >= 65) return colors.accentGreenLight;
  if (score >= 55) return colors.accentAmber;
  return colors.textSecondary;
}

export function simConfidenceColor(confidence: number): string {
  if (confidence >= 65) return colors.simGreen;
  if (confidence >= 50) return colors.simAmber;
  return colors.simRed;
}
