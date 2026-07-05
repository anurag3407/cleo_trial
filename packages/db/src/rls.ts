import { db } from './client';
import { sql } from 'drizzle-orm';
import crypto from 'crypto';
import { createEnv, authEnv } from '@cleo/config';

export async function withWorkspace<T>(workspaceId: string, fn: (tx: any) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.workspace_id', ${workspaceId}, true)`);
    return fn(tx);
  });
}

export function encryptCredentials(text: string): string {
  const env = createEnv(authEnv);
  const key = Buffer.from(env.DATA_ENCRYPTION_KEY, 'base64');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const tag = cipher.getAuthTag().toString('base64');
  return Buffer.concat([iv, Buffer.from(tag, 'base64'), Buffer.from(encrypted, 'base64')]).toString('base64');
}

export function decryptCredentials(enc: string): string {
  const env = createEnv(authEnv);
  const key = Buffer.from(env.DATA_ENCRYPTION_KEY, 'base64');
  const buf = Buffer.from(enc, 'base64');
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 12 + 16);
  const encrypted = buf.subarray(12 + 16).toString('base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  let decrypted = decipher.update(encrypted, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
