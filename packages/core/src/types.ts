export type ChannelType = "website" | "instagram" | "whatsapp";
export type ReplyMode = "static" | "ai" | "hybrid";
export type CarefulMode = "relaxed" | "balanced" | "strict";
export type Plan = "free" | "starter" | "pro" | "business";

export interface Persona {
  tone: "friendly" | "balanced" | "formal";
  verbosity: "brief" | "chatty";
  emoji: boolean;
}

export interface BusinessHours {
  tz: string;
  weekly: Array<{ day: 0|1|2|3|4|5|6; open: string; close: string }>;
}
