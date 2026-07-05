import { z } from 'zod';

export const GroundingSchema = z.object({
  grounded: z.boolean(),
  confidence: z.number().min(0).max(1),
  usedSnippets: z.array(z.number()),
});

export type Grounding = z.infer<typeof GroundingSchema>;

export function buildGroundingPrompt(snippets: string[], message: string, reply: string): string {
  const snippetsText = JSON.stringify(snippets);
  return `You are verifying a customer-service reply against source snippets.
SNIPPETS: ${snippetsText}
CUSTOMER: ${message}
REPLY: ${reply}
Is every business-specific claim in REPLY (prices, times, availability, services, policies, addresses) directly supported by the SNIPPETS? General courtesy, greetings, and the handoff line need no support.`;
}
