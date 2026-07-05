import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { createEnv, dbEnv } from '@cleo/config';
import * as schema from './schema/index';

const env = createEnv(dbEnv);

export const queryClient = postgres(env.DATABASE_URL);
export const db = drizzle(queryClient, { schema });

export const adminClient = postgres(env.DATABASE_URL_ADMIN);
export const dbAdmin = drizzle(adminClient, { schema });
