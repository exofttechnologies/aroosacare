export interface DiscoveryStage {
  stage: 1 | 2 | 3 | 4;
  code: string;
  cardTitle: string;
  unlockMessage: string;
  mysteryNote: string;
  tokenGoal: number;
  accentFrom: string;
  accentTo: string;
}

export const DISCOVERY_STAGES: DiscoveryStage[] = [
  {
    stage: 1,
    code: '01',
    cardTitle: 'Discovery 01 – A Little Secret.',
    unlockMessage: 'Something special is hiding here!',
    mysteryNote:
      'Beyond the sunny flowers and rustling leaves, a quiet secret stirs beneath the garden canopy.',
    tokenGoal: 4,
    accentFrom: '#7EE02A',
    accentTo: '#3D8E0D',
  },
  {
    stage: 2,
    code: '02',
    cardTitle: 'Discovery 02 – Something Special.',
    unlockMessage: 'A little secret is waiting to be discovered.',
    mysteryNote:
      'Sealed in golden shimmer and emerald ribbon, this garden keepsake refuses to reveal itself just yet.',
    tokenGoal: 10,
    accentFrom: '#FACC15',
    accentTo: '#D97706',
  },
  {
    stage: 3,
    code: '03',
    cardTitle: 'Discovery 03 – The Mystery Continues.',
    unlockMessage: "You're getting closer to something special!",
    mysteryNote:
      'Every token gathered brings the curious panda deeper into the heart of the hidden Aroosa trail.',
    tokenGoal: 18,
    accentFrom: '#38BDF8',
    accentTo: '#0284C7',
  },
  {
    stage: 4,
    code: '04',
    cardTitle: 'Discovery 04 – Almost There.',
    unlockMessage: 'The biggest mystery is still waiting!',
    mysteryNote:
      'All four garden seals glow bright—yet the grand unveiling remains a secret for just a little longer.',
    tokenGoal: 28,
    accentFrom: '#A3E635',
    accentTo: '#15803D',
  },
];

export const DISCOVERIES_STORAGE_KEY = 'aroosa_panda_discoveries_v1';
export const TOTAL_TOKENS_STORAGE_KEY = 'aroosa_panda_total_tokens_v1';

export function loadUnlockedDiscoveries(): number[] {
  try {
    const raw = localStorage.getItem(DISCOVERIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

export function saveUnlockedDiscoveries(stages: number[]): void {
  try {
    localStorage.setItem(DISCOVERIES_STORAGE_KEY, JSON.stringify(stages));
  } catch {
    // ignore storage limits
  }
}

export function loadTotalTokens(): number {
  try {
    const raw = localStorage.getItem(TOTAL_TOKENS_STORAGE_KEY);
    return raw ? parseInt(raw, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

export function saveTotalTokens(total: number): void {
  try {
    localStorage.setItem(TOTAL_TOKENS_STORAGE_KEY, String(total));
  } catch {
    // ignore storage limits
  }
}
