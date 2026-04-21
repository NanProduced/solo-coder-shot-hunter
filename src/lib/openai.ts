import OpenAI from 'openai';
import { getLLMConfig, getEmbeddingConfig } from './config';

export function createLLMClient(): OpenAI {
  const config = getLLMConfig();
  return new OpenAI({
    baseURL: config.baseUrl,
    apiKey: config.apiKey,
    dangerouslyAllowBrowser: false,
  });
}

export function createEmbeddingClient(): OpenAI {
  const config = getEmbeddingConfig();
  return new OpenAI({
    baseURL: config.baseUrl,
    apiKey: config.apiKey,
    dangerouslyAllowBrowser: false,
  });
}

export async function generateText(
  systemPrompt: string,
  userMessage: string,
  temperature: number = 0.7
): Promise<string> {
  const client = createLLMClient();
  const config = getLLMConfig();
  
  const response = await client.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature,
    max_tokens: 1000,
  });
  
  return response.choices[0]?.message?.content || '';
}

export async function generateJSON<T>(
  systemPrompt: string,
  userMessage: string,
  temperature: number = 0.1
): Promise<T> {
  const client = createLLMClient();
  const config = getLLMConfig();
  
  const response = await client.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  });
  
  const content = response.choices[0]?.message?.content || '{}';
  return JSON.parse(content) as T;
}

export async function createEmbedding(text: string): Promise<number[]> {
  const client = createEmbeddingClient();
  const config = getEmbeddingConfig();
  
  const response = await client.embeddings.create({
    model: config.model,
    input: text,
    dimensions: config.dimension,
  });
  
  return response.data[0]?.embedding || [];
}

export async function createEmbeddings(texts: string[]): Promise<number[][]> {
  const client = createEmbeddingClient();
  const config = getEmbeddingConfig();
  
  const response = await client.embeddings.create({
    model: config.model,
    input: texts,
    dimensions: config.dimension,
  });
  
  return response.data.map(item => item.embedding);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`向量维度不匹配: ${a.length} vs ${b.length}`);
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (normA * normB);
}
