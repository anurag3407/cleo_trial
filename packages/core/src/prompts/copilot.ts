import { z } from 'zod';

export const BotDraftSchema = z.object({
  businessName: z.string(),
  ownerFirstName: z.string().nullable(),
  kbProfile: z.string(),
  tone: z.enum(['friendly', 'balanced', 'formal']),
  welcomeMessage: z.string(),
  faqs: z.array(z.object({ q: z.string(), a: z.string() })),
  suggestedTestQuestions: z.array(z.string()).length(3),
  language: z.string(),
});

export type BotDraft = z.infer<typeof BotDraftSchema>;

export function buildCopilotPrompt(): string {
  return `You are CLEO Copilot. From these website pages, set up a customer-service assistant for this business.
Extract only what is truly on the pages — never invent prices or facts.`;
}
