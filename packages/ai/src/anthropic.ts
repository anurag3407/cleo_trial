import Anthropic from '@anthropic-ai/sdk';
import { createEnv, aiEnv } from '@cleo/config';

export function getAnthropicClient(): Anthropic {
  const env = createEnv(aiEnv);
  return new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
  });
}
