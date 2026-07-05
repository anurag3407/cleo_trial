import { messageProcessorWorker } from './workers/message-processor.js';
import { outboundSenderWorker } from './workers/outbound-sender.js';
import { crawlerWorker } from './workers/crawler.js';
import { weeklyDigestWorker, weeklyDigestQueue } from './workers/weekly-digest.js';

console.log('Workers started...');

// Add a repeatable job for the weekly digest
weeklyDigestQueue.add('weekly-digest-job', {}, {
  repeat: { pattern: '0 9 * * 1' } // Every Monday at 9:00 AM
});

process.on('SIGINT', async () => {
  console.log('Shutting down workers...');
  await messageProcessorWorker.close();
  await outboundSenderWorker.close();
  await crawlerWorker.close();
  await weeklyDigestWorker.close();
  process.exit(0);
});
