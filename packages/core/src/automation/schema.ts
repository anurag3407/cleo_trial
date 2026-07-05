import { z } from 'zod';

export const TriggerSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('ig_comment'), postScope: z.union([z.literal('any'), z.object({ postIds: z.array(z.string()) })]) }),
  z.object({ type: z.literal('ig_dm') }),
  z.object({ type: z.literal('ig_story_reply') }),
  z.object({ type: z.literal('wa_message') }),
  z.object({ type: z.literal('web_message') }),
]);

export const ConditionSchema = z.discriminatedUnion('field', [
  z.object({ field: z.literal('text'), op: z.enum(['contains_any', 'not_contains']), value: z.array(z.string()) }),
  z.object({ field: z.literal('contact'), op: z.literal('is_first_message') }),
  z.object({ field: z.literal('business_hours'), op: z.enum(['inside', 'outside']) }),
]);

export const ActionSchema = z.union([
  z.object({ type: z.literal('public_reply'), from: z.literal('comment_bank') }),
  z.object({ type: z.literal('private_dm'), mode: z.literal('static'), text: z.string() }),
  z.object({ type: z.literal('private_dm'), mode: z.literal('ai'), opening: z.string().optional() }),
  z.object({ type: z.literal('reply'), mode: z.literal('static'), text: z.string() }),
  z.object({ type: z.literal('reply'), mode: z.literal('ai') }),
  z.object({ type: z.literal('reply'), mode: z.literal('hybrid') }),
]);

export const AutomationSchema = z.object({
  id: z.string(),
  name: z.string(),
  channelType: z.enum(['website', 'instagram', 'whatsapp']),
  trigger: TriggerSchema,
  conditions: z.array(ConditionSchema),
  actions: z.array(ActionSchema),
  priority: z.number(),
  enabled: z.boolean(),
});

export type Trigger = z.infer<typeof TriggerSchema>;
export type Condition = z.infer<typeof ConditionSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Automation = z.infer<typeof AutomationSchema>;
