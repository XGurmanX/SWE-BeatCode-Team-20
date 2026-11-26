import { pool } from '../../db.js';

// Helper: Load unit with its lessons
export async function loadUnit(unit) {
  const [lessons] = await pool.query(`
    SELECT
      l.slug AS id,
      l.title,
      l.description,
      CONCAT(l.time_estimate, ' min') AS time_estimate,
      l.planned_questions AS numQuestions
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
    ORDER BY l.lesson_id
  `, [unit.id]);

  return {
    ...unit,
    lessonOverviews: lessons,
  };
}

