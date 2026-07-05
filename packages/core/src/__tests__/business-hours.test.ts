import { describe, it, expect } from 'vitest';
import { isOpen } from '../business-hours.js';

describe('business-hours', () => {
  it('returns true if no hours configured', () => {
    expect(isOpen(null, new Date())).toBe(true);
  });

  it('handles overnight correctly', () => {
    const hours = {
      tz: 'UTC',
      weekly: [{ day: 1 as const, open: '20:00', close: '02:00' }]
    };
    
    // Monday 21:00 should be open
    const d1 = new Date('2023-01-02T21:00:00Z'); // 2023-01-02 is Monday
    expect(isOpen(hours, d1)).toBe(true);

    // Tuesday 01:00 should be open (from Monday's shift)
    const d2 = new Date('2023-01-03T01:00:00Z');
    expect(isOpen(hours, d2)).toBe(true);
    
    // Tuesday 03:00 should be closed
    const d3 = new Date('2023-01-03T03:00:00Z');
    expect(isOpen(hours, d3)).toBe(false);
  });
});
