import { SearchQuery } from '@/types';
import { generateJSON } from '@/lib/openai';

const SYSTEM_PROMPT = `你是一个专业的图片搜索查询解析器。用户会用自然语言描述他们想要的图片，你需要将其解析为结构化的搜索参数。

请分析用户的查询，提取以下信息：
1. optimizedQuery: 优化后的英文搜索关键词，适用于图片搜索引擎（如Pexels、Unsplash）
2. keywords: 从查询中提取的关键概念列表（英文）
3. style: 图片风格（如：photography, illustration, 3d render, minimalist, cinematic, watercolor等），如果没有明确风格则返回null
4. orientation: 图片方向（landscape=横版, portrait=竖版, square=方形），如果没有明确方向则返回null
5. color: 主要颜色偏好（如：red, blue, warm, cool, black and white等），如果没有明确颜色偏好则返回null

注意事项：
- optimizedQuery应该是简洁、专业的英文关键词组合，不要包含中文
- 如果用户用中文描述，将其翻译为合适的英文关键词
- 确保optimizedQuery能够在Pexels和Unsplash上获得良好的搜索结果
- 对于抽象的描述，要转化为具体的视觉关键词

返回JSON格式，结构如下：
{
  "optimizedQuery": "string",
  "keywords": ["string"],
  "style": "string | null",
  "orientation": "landscape | portrait | square | null",
  "color": "string | null"
}`;

export interface ParsedQuery {
  optimizedQuery: string;
  keywords: string[];
  style: string | null;
  orientation: 'landscape' | 'portrait' | 'square' | null;
  color: string | null;
}

export function isValidParsedQuery(
  result: unknown
): result is ParsedQuery {
  if (!result || typeof result !== 'object') {
    return false;
  }
  
  const obj = result as Record<string, unknown>;
  
  if (typeof obj.optimizedQuery !== 'string' || !obj.optimizedQuery.trim()) {
    return false;
  }
  
  if (!Array.isArray(obj.keywords)) {
    return false;
  }
  
  return true;
}

export function createFallbackQuery(userQuery: string): ParsedQuery {
  const translated = translateToEnglish(userQuery);
  
  const keywords: string[] = [];
  if (translated) {
    keywords.push(...translated.split(/[\s,，。！？]+/).filter(Boolean));
  }
  if (keywords.length === 0) {
    keywords.push('image', 'photo');
  }
  
  return {
    optimizedQuery: translated || userQuery,
    keywords,
    style: null,
    orientation: null,
    color: null,
  };
}

export async function parseQueryWithLLM(
  userQuery: string
): Promise<ParsedQuery> {
  const userMessage = `请解析以下用户的图片搜索查询：

"${userQuery}"

请返回JSON格式的解析结果。`;

  try {
    const result = await generateJSON<ParsedQuery>(
      SYSTEM_PROMPT,
      userMessage,
      0.1
    );
    
    if (isValidParsedQuery(result)) {
      return result;
    }
    
    console.warn('LLM returned invalid parsed query, using fallback', result);
    return createFallbackQuery(userQuery);
  } catch (error) {
    console.error('LLM query parsing failed, using fallback:', error);
    return createFallbackQuery(userQuery);
  }
}

function translateToEnglish(text: string): string {
  const translations: Record<string, string> = {
    '风景': 'landscape',
    '自然': 'nature',
    '城市': 'city urban',
    '建筑': 'architecture building',
    '人物': 'people portrait',
    '动物': 'animal wildlife',
    '植物': 'plant nature',
    '美食': 'food delicious',
    '汽车': 'car vehicle',
    '科技': 'technology futuristic',
    '艺术': 'art creative',
    '抽象': 'abstract',
    '简约': 'minimalist simple',
    '现代': 'modern contemporary',
    '复古': 'vintage retro',
    '深色': 'dark moody',
    '明亮': 'bright light',
    '蓝色': 'blue',
    '红色': 'red',
    '绿色': 'green',
    '黄色': 'yellow',
    '白色': 'white',
    '黑色': 'black',
    '横版': 'landscape',
    '竖版': 'portrait',
    '方形': 'square',
    '高清': 'high quality HD',
    '壁纸': 'wallpaper background',
    '背景': 'background',
    '海报': 'poster',
    '设计': 'design',
    '创意': 'creative',
    '工作': 'work office',
    '办公': 'office',
    '会议': 'meeting conference',
    '商务': 'business corporate',
    '学校': 'school education',
    '学习': 'study education',
    '医疗': 'medical health',
    '健康': 'health',
    '健身': 'fitness exercise',
    '运动': 'sports',
    '旅行': 'travel',
    '度假': 'vacation holiday',
    '海滩': 'beach',
    '山': 'mountain',
    '海洋': 'ocean sea',
    '森林': 'forest woods',
    '日落': 'sunset',
    '日出': 'sunrise',
    '星空': 'stars night sky',
    '夜晚': 'night',
    '白天': 'daytime',
    '阳光': 'sunny sunlight',
    '阴天': 'cloudy overcast',
    '雨': 'rain rainy',
    '雪': 'snow snowy',
  };
  
  let result = text;
  
  for (const [chinese, english] of Object.entries(translations)) {
    result = result.replace(new RegExp(chinese, 'g'), `${english} `);
  }
  
  const hasChinese = /[\u4e00-\u9fa5]/.test(result);
  if (hasChinese) {
    return text.replace(/[\u4e00-\u9fa5，。！？、；：""''（）\[\]{}]+/g, ' ').trim();
  }
  
  return result.trim().replace(/\s+/g, ' ');
}

export async function buildSearchQuery(
  userQuery: string
): Promise<SearchQuery> {
  const parsed = await parseQueryWithLLM(userQuery);
  
  return {
    originalQuery: userQuery,
    optimizedQuery: parsed.optimizedQuery,
    keywords: parsed.keywords,
    style: parsed.style || undefined,
    orientation: parsed.orientation || undefined,
    color: parsed.color || undefined,
  };
}
