export type FamilyId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'deepseek'
  | 'qwen'
  | 'meta'
  | 'xai';

export type EraId =
  | 'foundation'
  | 'alignment'
  | 'multimodal'
  | 'reasoning-dawn'
  | 'deep-thinking'
  | 'agentic-frontier';

export type BenchmarkMetricId = 'arenaElo' | 'gpqaDiamond' | 'sweBench' | 'aime';

export interface EraInfo {
  id: EraId;
  years: string;
  title: string;
  subtitle: string;
  accent: string;
  keyShift: string;
}

export interface ModelFamily {
  id: FamilyId;
  name: string;
  cnName: string;
  lab: string;
  tagline: string;
  philosophy: string;
  color: string;
  softBg: string;
  borderGlow: string;
  openStrategy: 'closed' | 'open' | 'hybrid';
  foundedYear: number;
  signatureInnovations: string[];
}

export interface CapabilityScores {
  reasoning: number;
  coding: number;
  multimodal: number;
  longContext: number;
  agentic: number;
  efficiency: number;
}

export interface ModelBenchmarks {
  arenaElo?: number;
  gpqaDiamond?: number;
  sweBench?: number;
  aime?: number;
}

export interface UpgradeDiffItem {
  label: string;
  before: string;
  after: string;
  highlight?: boolean;
}

export interface UpgradeDelta {
  prevModelId?: string;
  prevModelName?: string;
  headline: string;
  bridgeTag: string;
  diffs: UpgradeDiffItem[];
}

export interface LLMVersion {
  id: string;
  familyId: FamilyId;
  name: string;
  shortName: string;
  releaseDate: string; // YYYY-MM
  year: number;
  quarter: string; // e.g. '2025 Q1'
  eraId: EraId;
  isLandmark?: boolean;
  isOpenWeight: boolean;
  architecture: string;
  contextWindow: string;
  contextTokens: number;
  modalities: string[];
  tags: string[];
  pricingTier: string;
  oneLiner: string;
  highlights: string[];
  upgradeFromPrev: UpgradeDelta;
  capabilities: CapabilityScores;
  benchmarks: ModelBenchmarks;
}

export interface BenchmarkMetricMeta {
  id: BenchmarkMetricId;
  label: string;
  shortLabel: string;
  unit: string;
  description: string;
  minDomain: number;
  maxDomain: number;
  humanBaseline?: {
    value: number;
    label: string;
  };
}

export interface LeaderboardEntry {
  modelId: string;
  name: string;
  familyId: FamilyId;
  isOpenWeight: boolean;
  arenaElo: number;
  gpqaDiamond: number;
  sweBench: number;
  aime: number;
  isNew?: boolean;
}

export interface LeaderboardSnapshot {
  quarter: string;
  dateLabel: string;
  eraTitle: string;
  commentary: string;
  entries: LeaderboardEntry[];
}
