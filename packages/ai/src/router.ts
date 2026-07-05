import { getAnthropicClient } from './anthropic.js';
import { withRetry } from './retry.js';

export const models = {
  haiku: 'claude-haiku-4-5',
  sonnet: 'claude-sonnet-4-6',
  opus: 'claude-opus-4-8'
};

export function estimateCostUsd(usage: { in: number, out: number }, model: string): number {
  if (model.includes('haiku')) return (usage.in * 1 + usage.out * 5) / 1000000;
  if (model.includes('sonnet')) return (usage.in * 3 + usage.out * 15) / 1000000;
  if (model.includes('opus')) return (usage.in * 5 + usage.out * 25) / 1000000;
  return 0;
}

export const routerConfig = {
  classify: {
    model: models.haiku,
    max_tokens: 300,
  },
  replyStandard: {
    model: models.haiku,
    max_tokens: 400
  },
  replyPremium: {
    model: models.sonnet,
    max_tokens: 500,
    thinking: { type: "disabled" },
  },
  grounding: {
    model: models.haiku,
    max_tokens: 200
  },
  copilotDraft: {
    model: models.opus,
    max_tokens: 4000,
    thinking: { type: "adaptive" }
  }
};
