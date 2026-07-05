export type PreGateResult = 
  | { kind: "proceed" }
  | { kind: "halt"; reason: string }
  | { kind: "static"; text: string }
  | { kind: "handoff" };

export interface PreGateInput {
  text: string;
  isPaused: boolean;
  controller: 'bot' | 'human';
  bannedTopics: string[];
  afterHoursMode: 'ai' | 'static';
  afterHoursMessage?: string | null;
  fallbackMessage: string;
  isOutsideHours: boolean;
}

export function runPreGates(input: PreGateInput): PreGateResult {
  const norm = input.text.trim().toLowerCase();
  const optOuts = ["stop", "unsubscribe", "stopall", "opt out", "optout", "cancel messages"];
  
  if (optOuts.includes(norm)) {
    return { kind: "halt", reason: "opt_out" };
  }
  
  if (input.isPaused) {
    return { kind: "halt", reason: "paused" };
  }
  
  if (input.controller === "human") {
    return { kind: "halt", reason: "human_controlled" };
  }
  
  for (const topic of input.bannedTopics) {
    if (norm.includes(topic.toLowerCase())) {
      return { kind: "static", text: input.fallbackMessage };
    }
  }
  
  if (input.afterHoursMode === "static" && input.isOutsideHours) {
    return { kind: "static", text: input.afterHoursMessage || input.fallbackMessage };
  }
  
  return { kind: "proceed" };
}
