import type { Automation, Trigger } from './schema.js';
import { isOpen } from '../business-hours.js';
import type { BusinessHours } from '../types.js';

export interface AutomationContext {
  isFirstMessage: boolean;
  now: Date;
  botHours?: BusinessHours | null;
  text: string;
}

export function matchAutomations(
  automations: Automation[],
  event: Trigger,
  ctx: AutomationContext
): Automation | null {
  const activeRules = automations
    .filter(a => a.enabled && a.trigger.type === event.type)
    .sort((a, b) => a.priority - b.priority);

  for (const rule of activeRules) {
    if (rule.trigger.type === 'ig_comment' && event.type === 'ig_comment') {
      if (rule.trigger.postScope !== 'any' && event.postScope !== 'any') {
        const ruleIds = rule.trigger.postScope.postIds;
        const eventIds = event.postScope.postIds;
        const intersect = ruleIds.some(id => eventIds.includes(id));
        if (!intersect) continue;
      }
    }

    const matchesAll = rule.conditions.every(cond => {
      if (cond.field === 'text') {
        const textLower = ctx.text.toLowerCase();
        const vals = cond.value.map(v => v.toLowerCase());
        if (cond.op === 'contains_any') {
          return vals.some(v => textLower.includes(v));
        } else if (cond.op === 'not_contains') {
          return !vals.some(v => textLower.includes(v));
        }
      } else if (cond.field === 'contact') {
        if (cond.op === 'is_first_message') {
          return ctx.isFirstMessage;
        }
      } else if (cond.field === 'business_hours') {
        const currentlyOpen = isOpen(ctx.botHours, ctx.now);
        if (cond.op === 'inside') return currentlyOpen;
        if (cond.op === 'outside') return !currentlyOpen;
      }
      return false;
    });

    if (matchesAll) return rule;
  }

  return null;
}
