import { Injectable } from '@nestjs/common';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { dbAdmin } from '@cleo/db';
import { createEnv, authEnv } from '@cleo/config';

@Injectable()
export class AuthService {
  public auth: any;
  constructor() {
    const env = createEnv(authEnv);
    this.auth = betterAuth({
      database: drizzleAdapter(dbAdmin, {
        provider: 'pg',
      }),
      emailAndPassword: {
        enabled: true,
      },
      secret: env.AUTH_SECRET,
      baseURL: env.AUTH_BASE_URL,
    });
  }
}
