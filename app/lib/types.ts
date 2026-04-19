export type AdCopy = {
  id: string;
  headline: string;
  body: string;
  cta: string;
};

export type CritiqueItem = {
  adId: string;
  hookStrength: number;
  clarity: number;
  conversionPotential: number;
  weaknesses: string;
  isBest: boolean;
};

export type Critique = {
  bestAdId: string;
  summary: string;
  items: CritiqueItem[];
};

export type AgentResult = {
  ads: AdCopy[];
  critique: Critique;
  improvedAd: AdCopy;
  usedMock: boolean;
};

