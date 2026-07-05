import { describe, it, expect } from 'vitest';
import { runPreGates } from '../guardrails/pre-gates.js';

describe('pre-gates', () => {
  it('halts on opt-out', () => {
    const res = runPreGates({
      text: " STOP ",
      isPaused: false,
      controller: 'bot',
      bannedTopics: [],
      afterHoursMode: 'ai',
      fallbackMessage: '',
      isOutsideHours: false
    });
    expect(res).toEqual({ kind: "halt", reason: "opt_out" });
  });

  it('proceeds normally', () => {
    const res = runPreGates({
      text: "hello",
      isPaused: false,
      controller: 'bot',
      bannedTopics: [],
      afterHoursMode: 'ai',
      fallbackMessage: '',
      isOutsideHours: false
    });
    expect(res).toEqual({ kind: "proceed" });
  });
});
