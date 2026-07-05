import { Worker, Job } from 'bullmq';
import { connection } from '../redis.js';
import * as cheerio from 'cheerio';
import { embed } from '@cleo/ai';
import { dbAdmin, chunks, documents } from '@cleo/db';

export const crawlerWorker = new Worker('crawler', async (job: Job) => {
  const { url, sourceId, documentId } = job.data;
  console.log(`Crawling URL ${url} for document ${documentId}`);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const html = await res.text();
    const $ = cheerio.load(html);
    
    // Simple text extraction
    $('script, style, noscript').remove();
    const text = $('body').text().replace(/\s+/g, ' ').trim();
    
    // Chunking (naive 500 chars for now)
    const chunkSize = 500;
    const textChunks: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) {
      textChunks.push(text.slice(i, i + chunkSize));
    }

    if (textChunks.length === 0) return { success: true, chunks: 0 };

    // Get embeddings
    const embeddings = await embed(textChunks, 'document');

    // Save to DB
    for (let i = 0; i < textChunks.length; i++) {
      await dbAdmin.insert(chunks).values({
        documentId,
        content: textChunks[i]!,
        embedding: embeddings[i]!
      });
    }

    return { success: true, chunks: textChunks.length };
  } catch (error: any) {
    console.error(`Crawl failed:`, error.message);
    throw error;
  }
}, { connection: connection as any });

crawlerWorker.on('completed', (job) => {
  console.log(`Crawler job ${job.id} completed!`);
});
