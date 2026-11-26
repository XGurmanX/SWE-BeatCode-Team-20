import { generateResponse } from './gemini.js';
import { aiConfig } from '../config/ai.js';

// Format incoming frontend data.
function formatRequest(data) {
  // TODO: Define the final request structure.
  return JSON.stringify(data);
}

// Format outgoing AI data.
function formatResponse(response) {
  // TODO: Define the final response structure.
  return {
    response,
  };
}

// Generate AI feedback.
export async function generateFeedback(data) {
  const prompt = formatRequest(data);

  const response = await generateResponse(prompt, aiConfig);

  return formatResponse(response);
}