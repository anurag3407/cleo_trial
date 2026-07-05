export function verifyNumbers(reply: string, evidence: string): { ok: boolean; unverified: string[] } {
  const regexes = [
    /[$€£₹]\s?\d[\d.,]*/g,
    /\b\d[\d.,]*\s?(?:usd|eur|inr|gbp|dollars?|euros?|rupees?|rs\.?)\b/gi,
    /\b\d[\d.,]*\s?%/g,
    /\b\d{1,2}:\d{2}\b/g,
    /(?<![\d.,])\d{3,}(?:[.,]\d+)?(?![\d.,])/g
  ];

  const plainNumbers = /\d[\d.,]*/g;

  const canonicalize = (token: string, isEvidence: boolean = false) => {
    let s = token.toLowerCase();
    s = s.replace(/[$€£₹]/g, '');
    s = s.replace(/\b(?:usd|eur|inr|gbp|dollars?|euros?|rupees?|rs\.?)\b/g, '');
    s = s.replace(/,/g, '');
    s = s.trim();
    if (s.endsWith('.00')) {
      s = s.slice(0, -3);
    }
    if (s.endsWith('.')) {
      s = s.slice(0, -1);
    }
    if (/\d{1,2}:\d{2}/.test(s)) {
      if (s.startsWith('0') && s.length > 4) {
        s = s.slice(1);
      }
    }
    return s;
  };

  const extract = (text: string, includePlain: boolean = false) => {
    const tokens = new Set<string>();
    for (const r of regexes) {
      const matches = text.match(r) || [];
      for (const m of matches) {
        tokens.add(canonicalize(m));
      }
    }
    if (includePlain) {
      const matches = text.match(plainNumbers) || [];
      for (const m of matches) {
        tokens.add(canonicalize(m));
      }
    }
    return tokens;
  };

  const replyTokens = extract(reply);
  const evidenceTokens = extract(evidence, true);

  const unverified: string[] = [];
  for (const t of replyTokens) {
    if (!evidenceTokens.has(t)) {
      unverified.push(t);
    }
  }

  return { ok: unverified.length === 0, unverified };
}
