import { pool } from '../db.js';
import { generateResponse } from './gemini.js';
import { aiConfig } from '../config/ai.js';

// Retrieve the problem description from the database.
async function getProblemDescription(unitId, lessonId, problemId) {
  const [rows] = await pool.query(`
    SELECT e.description
    FROM exercises e
    JOIN lessons l ON l.lesson_id = e.lesson_id
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
      AND l.slug = ?
      AND e.number = ?
    LIMIT 2
  `, [
    unitId,
    lessonId,
    problemId,
  ]);

  if (rows.length === 0) {
    return null;
  }

  if (rows.length > 1) {
    throw Object.assign(
      new Error('Multiple matching problems found'),
      { status: 409 }
    );
  }

  return rows[0].description;
}

// Format the data sent to Gemini.
function formatRequest(description, code, language) {
  return JSON.stringify({
    description,
    code,
    language,
  });
}

// Format the response returned to the frontend.
function formatResponse(response) {
  const data = JSON.parse(response);

  const fields = [
    'timeEfficiency',
    'spaceEfficiency',
    'review',
    'hint',
  ];

  for (const field of fields) {
    if (
      typeof data[field] !== 'string' ||
      !data[field].trim()
    ) {
      throw new Error('Invalid AI response');
    }
  }

  return {
    timeEfficiency: data.timeEfficiency,
    spaceEfficiency: data.spaceEfficiency,
    review: data.review,
    hint: data.hint,
  };
}

// Generate AI feedback for a submitted problem.
export async function generateFeedback(data) {
  const {
    unitId,
    lessonId,
    problemId,
    code,
    language,
  } = data;

  const description = await getProblemDescription(
    unitId,
    lessonId,
    problemId
  );

  if (!description?.trim()) {
    throw Object.assign(
      new Error('Problem description not found'),
      { status: 404 }
    );
  }

  const prompt = formatRequest(
    description,
    code,
    language
  );

  const response = await generateResponse(
    prompt,
    aiConfig
  );

  return formatResponse(response);
}