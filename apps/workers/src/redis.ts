import { Redis } from 'ioredis';
import { createEnv, redisEnv } from '@cleo/config';

const env = createEnv(redisEnv);

export const connection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});
