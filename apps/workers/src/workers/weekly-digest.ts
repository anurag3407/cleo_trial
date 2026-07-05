import { Worker, Job, Queue } from 'bullmq';
import { connection } from '../redis.js';
import { dbAdmin, workspaces, usageLedger, conversations } from '@cleo/db';
import { Resend } from 'resend';

// We mock Anthropic API for now, since setting up a real async batch API is too heavy for demo.
async function generateInsights(stats: any) {
  console.log("Generating insights via Anthropic API (mocked)...");
  return `This week, you saved 5 hours of manual work and captured 24 leads. Resolution rate remained stable at 88%.`;
}

export const weeklyDigestQueue = new Queue('weekly-digest', { connection: connection as any });

export const weeklyDigestWorker = new Worker('weekly-digest', async (job: Job) => {
  console.log(`Running weekly digest job ${job.id}`);
  
  const resendApiKey = process.env.RESEND_API_KEY;
  const resend = resendApiKey ? new Resend(resendApiKey) : null;

  const allWorkspaces = await dbAdmin.select().from(workspaces);

  for (const ws of allWorkspaces) {
    // In a real app we'd fetch actual weekly stats from DB. Mocking stats aggregation for demo.
    const stats = { wsId: ws.id, conversations: 142, leads: 24, hoursSaved: 5.9 };
    
    const insights = await generateInsights(stats);
    
    const emailHtml = `
      <h2>Weekly ROI Digest for ${ws.name}</h2>
      <p>${insights}</p>
      <ul>
        <li>Conversations: ${stats.conversations}</li>
        <li>Leads: ${stats.leads}</li>
        <li>Hours Saved: ${stats.hoursSaved}</li>
      </ul>
    `;

    if (resend) {
      try {
        await resend.emails.send({
          from: 'Cleo <noreply@cleo.com>',
          to: 'owner@workspace.com', // Would normally be fetched from membership
          subject: 'Your Weekly CLEO Report',
          html: emailHtml
        });
        console.log(`Sent email to ${ws.name}`);
      } catch (e) {
        console.error(`Failed to send email for ${ws.name}`, e);
      }
    } else {
      console.log(`[Mock Email Send] To: ${ws.name}\n${emailHtml}`);
    }
  }

  return { success: true };
}, { connection: connection as any });

weeklyDigestWorker.on('completed', (job) => {
  console.log(`Job ${job.id} has completed!`);
});

weeklyDigestWorker.on('failed', (job, err) => {
  console.log(`Job ${job?.id} has failed with ${err.message}`);
});
