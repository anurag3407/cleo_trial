import { Worker, Job } from 'bullmq';
import { connection } from '../redis.js';

export const messageProcessorWorker = new Worker('message-processor', async (job: Job) => {
  console.log(`Processing message job ${job.id}:`, job.data);
  // LLM and rules logic would go here in full implementation
  return { success: true };
}, { connection: connection as any });

messageProcessorWorker.on('completed', (job) => {
  console.log(`Job ${job.id} has completed!`);
});

messageProcessorWorker.on('failed', (job, err) => {
  console.log(`Job ${job?.id} has failed with ${err.message}`);
});
