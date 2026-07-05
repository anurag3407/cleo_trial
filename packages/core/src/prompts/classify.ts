import { z } from 'zod';

export const ClassificationSchema = z.object({
  language: z.string(),
  intent: z.enum(['question', 'booking', 'purchase', 'handoff_request', 'smalltalk', 'spam', 'other']),
  wantsHuman: z.boolean(),
  inScope: z.boolean(),
});

export type Classification = z.infer<typeof ClassificationSchema>;

export function buildClassifyPrompt(text: string, lastBotLine: string | null): string {
  const context = lastBotLine || 'none';
  return `Classify the customer message for a small-business assistant. Message: "${text}". Recent context: "${context}".`;
}
