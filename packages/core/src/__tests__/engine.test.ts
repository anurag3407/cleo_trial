import { describe, it, expect } from 'vitest';
import { matchAutomations } from '../automation/engine.js';
import type { Automation } from '../automation/schema.js';

describe('matchAutomations', () => {
  it('priority order, first-match, condition AND', () => {
    const rules: Automation[] = [
      {
        id: '1', name: 'R1', channelType: 'website',
        trigger: { type: 'web_message' },
        conditions: [{ field: 'text', op: 'contains_any', value: ['hello'] }],
        actions: [{ type: 'reply', mode: 'static', text: 'hi' }],
        priority: 10,
        enabled: true
      },
      {
        id: '2', name: 'R2', channelType: 'website',
        trigger: { type: 'web_message' },
        conditions: [{ field: 'text', op: 'contains_any', value: ['hello'] }],
        actions: [{ type: 'reply', mode: 'static', text: 'hi2' }],
        priority: 5,
        enabled: true
      }
    ];

    const match = matchAutomations(rules, { type: 'web_message' }, {
      isFirstMessage: true,
      now: new Date(),
      text: 'hello there'
    });

    expect(match?.id).toBe('2'); // lower priority number wins
  });

  it('disabled skip', () => {
    const rules: Automation[] = [
      {
        id: '1', name: 'R1', channelType: 'website',
        trigger: { type: 'web_message' },
        conditions: [],
        actions: [{ type: 'reply', mode: 'ai' }],
        priority: 10,
        enabled: false
      }
    ];

    const match = matchAutomations(rules, { type: 'web_message' }, {
      isFirstMessage: true, now: new Date(), text: 'hi'
    });
    expect(match).toBeNull();
  });
});
