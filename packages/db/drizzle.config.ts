import { defineConfig } from 'drizzle-kit';
import { createEnv, dbEnv } from '@cleo/config';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = createEnv(dbEnv);

export default defineConfig({
  schema: './src/schema/*.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: env.DATABASE_URL_ADMIN,
  },
  verbose: true,
  strict: true,
});
