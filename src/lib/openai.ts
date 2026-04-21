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

export function extractJSON(content: string): string {
  if (!content) {
    return '{}';
  }
  
  const thinkPattern = /<think>[\s\S]*?<\/think>/g;
  let cleaned = content.replace(thinkPattern, '').trim();
  
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');
  
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
  }
  
  const backtickPattern = /```(?:json)?\s*([\s\S]*?)\s*```/;
  const backtickMatch = cleaned.match(backtickPattern);
  if (backtickMatch && backtickMatch[1]) {
    cleaned = backtickMatch[1].trim();
  }
  
  return cleaned;
}

export function safeJSONParse<T>(content: string, fallback: T): T {
  try {
    return JSON.parse(content) as T;
  } catch (e) {
    console.warn('JSON parse failed, trying to extract...', e);
    
    const extracted = extractJSON(content);
    try {
      return JSON.parse(extracted) as T;
    } catch (e2) {
      console.error('Failed to parse JSON even after extraction:', e2);
      console.error('Original content:', content);
      console.error('Extracted content:', extracted);
      return fallback;
    }
  }
}

export async function generateJSON<T>(
  systemPrompt: string,
  userMessage: string,
  temperature: number = 0.1
): Promise<T> {
  const client = createLLMClient();
  const config = getLLMConfig();
  
  try {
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
    
    return safeJSONParse(content, {} as T);
  } catch (error) {
    console.error('generateJSON failed:', error);
    
    try {
      const response = await client.chat.completions.create({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt + '\n\n重要：你的回复必须只包含有效的JSON，不要包含任何其他文字、思考过程或标签。' },
          { role: 'user', content: userMessage },
        ],
        temperature,
        max_tokens: 2000,
      });
      
      const content = response.choices[0]?.message?.content || '{}';
      return safeJSONParse(content, {} as T);
    } catch (error2) {
      console.error('generateJSON fallback also failed:', error2);
      throw error2;
    }
  }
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
