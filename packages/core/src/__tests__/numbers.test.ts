import { describe, it, expect } from 'vitest';
import { verifyNumbers } from '../guardrails/numbers.js';

describe('verifyNumbers', () => {
  it('passes when no numbers are present', () => {
    expect(verifyNumbers("Hello world", "").ok).toBe(true);
  });

  it('matches currency correctly', () => {
    expect(verifyNumbers("That will be €120", "The cost is €120.").ok).toBe(true);
  });

  it('handles thousands separators', () => {
    expect(verifyNumbers("€1,200", "The price is 1200 euros").ok).toBe(true);
  });

  it('matches time', () => {
    expect(verifyNumbers("We open at 10:00", "Hours: 10:00 to 18:00").ok).toBe(true);
  });

  it('skips 2-digit bare numbers', () => {
    expect(verifyNumbers("We have 3 stylists and 12 stations.", "").ok).toBe(true);
  });

  it('fails unverified price', () => {
    expect(verifyNumbers("The cost is €120", "The cost is €100").ok).toBe(false);
  });

  it('allows customer-echoed numbers', () => {
    expect(verifyNumbers("You asked about 5000", "Customer: 5000").ok).toBe(true);
  });
});
