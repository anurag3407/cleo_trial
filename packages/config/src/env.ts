import { z } from 'zod';

export function createEnv<T extends z.ZodTypeAny>(schema: T): z.infer<T> {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const errors = result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    throw new Error(`Environment variables validation failed: ${errors}`);
  }
  return result.data;
}

export const dbEnv = z.object({
  DATABASE_URL: z.string().min(1),
  DATABASE_URL_ADMIN: z.string().min(1),
});

export const redisEnv = z.object({
  REDIS_URL: z.string().min(1),
});

export const aiEnv = z.object({
  ANTHROPIC_API_KEY: z.string().min(1),
  VOYAGE_API_KEY: z.string().min(1),
});

export const r2Env = z.object({
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_BUCKET: z.string().min(1),
  R2_PUBLIC_BASE_URL: z.string().min(1),
  R2_ENDPOINT: z.string().optional(),
});

export const authEnv = z.object({
  AUTH_SECRET: z.string().min(1),
  AUTH_BASE_URL: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  COOKIE_DOMAIN: z.string().optional(),
  DATA_ENCRYPTION_KEY: z.string().min(1),
  WIDGET_JWT_SECRET: z.string().min(1),
});

export const stripeEnv = z.object({
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_PUBLISHABLE_KEY: z.string().min(1),
});

export const metaEnv = z.object({
  META_APP_ID: z.string().min(1),
  META_APP_SECRET: z.string().min(1),
  META_WEBHOOK_VERIFY_TOKEN: z.string().min(1),
  META_GRAPH_VERSION: z.string().default('v23.0'),
  META_ES_CONFIG_ID: z.string().optional(),
});
