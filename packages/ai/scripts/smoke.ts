import { embed } from '../src/voyage.js';
import { getAnthropicClient } from '../src/anthropic.js';

async function main() {
  console.log("Smoke test requires ANTHROPIC_API_KEY and VOYAGE_API_KEY to run.");
}

main().catch(console.error);
