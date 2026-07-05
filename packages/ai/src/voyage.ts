import { createEnv, aiEnv } from '@cleo/config';
import { withRetry } from './retry.js';
import { AppError } from '@cleo/core';

export async function embed(texts: string[], inputType: "document" | "query"): Promise<number[][]> {
  if (texts.length === 0) return [];
  const env = createEnv(aiEnv);
  
  return withRetry(async () => {
    const res = await fetch('https://api.voyageai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.VOYAGE_API_KEY}`
      },
      body: JSON.stringify({
        model: "voyage-3.5-lite",
        input: texts,
        input_type: inputType
      })
    });
    
    if (!res.ok) {
      throw new AppError('UPSTREAM_ERROR', `Voyage API error: ${res.statusText}`);
    }
    
    const data = (await res.json()) as any;
    return data.data.map((item: any) => item.embedding);
  });
}

export async function rerank(query: string, documents: string[]): Promise<Array<{index: number, relevance_score: number}>> {
  if (documents.length === 0) return [];
  const env = createEnv(aiEnv);
  
  return withRetry(async () => {
    const res = await fetch('https://api.voyageai.com/v1/rerank', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.VOYAGE_API_KEY}`
      },
      body: JSON.stringify({
        model: "rerank-2.5-lite",
        query,
        documents,
        top_k: documents.length
      })
    });
    
    if (!res.ok) {
      throw new AppError('UPSTREAM_ERROR', `Voyage rerank error: ${res.statusText}`);
    }
    
    const data = (await res.json()) as any;
    return data.data;
  });
}
