import { LeanBadge } from './LeanBadge';

export const TIER_BADGES = {
  algorithmic: {
    label: 'ALGORITHMIC',
    color: '#38bdf8',
  },
  projection: {
    label: 'PROJECTION',
    color: '#2dd4bf',
  },
  ai: {
    label: 'AI-ASSISTED',
    color: '#a78bfa',
  },
  predictive: {
    label: 'PREDICTIVE',
    color: '#34d399',
  },
} as const;

type Tier = keyof typeof TIER_BADGES;

type Props = {
  tier?: Tier;
  small?: boolean;
};

export function TierBadge({ tier = 'algorithmic', small = true }: Props) {
  const badge = TIER_BADGES[tier] ?? TIER_BADGES.algorithmic;
  return <LeanBadge label={badge.label} small={small} color={badge.color} />;
}
