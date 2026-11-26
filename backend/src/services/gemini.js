import { GoogleGenAI } from '@google/genai';

let ai;

const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export async function generateResponse(prompt, config = {}) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured');
  }

  ai ??= new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      ...config,
      abortSignal: AbortSignal.timeout(25000),
    },
  });

  if (!response.text) {
    throw new Error('Empty Gemini response');
  }

  return response.text;
}