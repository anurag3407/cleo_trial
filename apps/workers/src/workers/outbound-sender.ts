import { Worker, Job } from 'bullmq';
import { connection } from '../redis.js';

import crypto from 'crypto';
import { dbAdmin, outboundWebhooks } from '@cleo/db';
import { eq } from 'drizzle-orm';

export const outboundSenderWorker = new Worker('outbound-sender', async (job: Job) => {
  console.log(`Sending outbound job ${job.id}:`, job.data);
  
  if (job.data.type === 'webhook') {
    const { workspaceId, event, payload } = job.data;
    const webhooks = await dbAdmin.select().from(outboundWebhooks).where(eq(outboundWebhooks.workspaceId, workspaceId));
    
    for (const hook of webhooks) {
      if (hook.active && (hook.events as string[]).includes(event)) {
        const payloadString = JSON.stringify(payload);
        const signature = crypto.createHmac('sha256', hook.secret).update(payloadString).digest('hex');
        
        try {
          await fetch(hook.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Cleo-Signature': signature
            },
            body: payloadString
          });
          console.log(`Successfully dispatched webhook to ${hook.url}`);
        } catch (e) {
          console.error(`Failed to dispatch webhook to ${hook.url}`, e);
        }
      }
    }
    return { success: true };
  }

  // Logic to dispatch to actual channels (WA, Web, IG)
  return { success: true };
}, { connection: connection as any });

outboundSenderWorker.on('completed', (job) => {
  console.log(`Outbound job ${job.id} has completed!`);
});

outboundSenderWorker.on('failed', (job, err) => {
  console.log(`Outbound job ${job?.id} has failed with ${err.message}`);
});
