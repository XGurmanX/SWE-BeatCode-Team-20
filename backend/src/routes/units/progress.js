import { Router } from 'express';
import { pool } from '../../db.js';
import { findOrCreateUser } from '../../services/users.js';

const router = Router();

// GET /api/units/:unitId/progress
router.get('/:unitId/progress', async (req, res) => {
  // Verify that the unit exists
  const [[unit]] = await pool.query(`
    SELECT unit_id
    FROM units
    WHERE slug = ?
  `, [req.params.unitId]);

  if (!unit) {
    return res.status(404).json({
      error: 'Unit not found',
    });
  }

  const user = await findOrCreateUser(
    req.auth0Id,
    req.get('authorization')
  );

  const [rows] = await pool.query(`
    SELECT
      l.slug AS lessonid,
      CAST(? AS CHAR) AS userid,
      COALESCE(p.lesson_watched, 0) AS lessonWatched,
      COALESCE(p.example_completed, 0) AS exampleCompleted,
      COALESCE(p.questions_completed, 0) AS questionsCompleted
    FROM lessons l
    LEFT JOIN lesson_progress p
      ON p.lesson_id = l.lesson_id
      AND p.user_id = ?
    WHERE l.unit_id = ?
    ORDER BY l.lesson_id
  `, [
    String(user.id),
    user.id,
    unit.unit_id,
  ]);

  res.json(rows.map(row => ({
    ...row,
    lessonWatched: Boolean(row.lessonWatched),
    exampleCompleted: Boolean(row.exampleCompleted),
  })));
});

// PATCH /api/units/:unitId/lessons/:lessonId/progress
// Saves progress for the currently authenticated user.
router.patch('/:unitId/lessons/:lessonId/progress', async (req, res) => {
  const allowedFields = {
    lessonWatched: 'lesson_watched',
    exampleCompleted: 'example_completed',
    questionsCompleted: 'questions_completed',
  };

  // Validate request body
  if (
    !req.body ||
    typeof req.body !== 'object' ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      error: 'Request body must be a JSON object',
    });
  }

  const updates = Object.entries(req.body);

  if (
    updates.length === 0 ||
    updates.some(([key]) => !Object.hasOwn(allowedFields, key))
  ) {
    return res.status(400).json({
      error: 'Invalid progress fields',
    });
  }

  // Validate field values
  for (const [key, value] of updates) {
    if (key === 'questionsCompleted') {
      if (!Number.isSafeInteger(value) || value < 0) {
        return res.status(400).json({
          error: 'questionsCompleted must be a non-negative integer',
        });
      }
    } else if (typeof value !== 'boolean') {
      return res.status(400).json({
        error: `${key} must be a boolean`,
      });
    }
  }

  // Find lesson within its parent unit
  const [[lesson]] = await pool.query(`
    SELECT l.lesson_id, l.planned_questions
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
      AND l.slug = ?
  `, [
    req.params.unitId,
    req.params.lessonId,
  ]);

  if (!lesson) {
    return res.status(404).json({
      error: 'Lesson not found in unit',
    });
  }

  const questionUpdate = req.body.questionsCompleted;

  if (
    questionUpdate !== undefined &&
    questionUpdate > lesson.planned_questions
  ) {
    return res.status(400).json({
      error: 'questionsCompleted exceeds planned questions',
    });
  }

  // Identify the authenticated user
  const user = await findOrCreateUser(
    req.auth0Id,
    req.get('authorization')
  );

  // Build safe SQL using whitelisted column names
  const columns = updates.map(([key]) => allowedFields[key]);
  const values = updates.map(([, value]) => value);

  const placeholders = columns.map(() => '?').join(', ');
  const assignments = columns
    .map(column => `${column} = ?`)
    .join(', ');

  // Insert or update progress without resetting unspecified fields
  await pool.query(`
    INSERT INTO lesson_progress
      (user_id, lesson_id, ${columns.join(', ')})
    VALUES (?, ?, ${placeholders})
    ON DUPLICATE KEY UPDATE ${assignments}
  `, [
    user.id,
    lesson.lesson_id,
    ...values,
    ...values,
  ]);

  // Retrieve the saved progress
  const [[progress]] = await pool.query(`
    SELECT
      lesson_watched AS lessonWatched,
      example_completed AS exampleCompleted,
      questions_completed AS questionsCompleted
    FROM lesson_progress
    WHERE user_id = ?
      AND lesson_id = ?
  `, [
    user.id,
    lesson.lesson_id,
  ]);

  res.json({
    lessonid: req.params.lessonId,
    userid: String(user.id),
    lessonWatched: Boolean(progress.lessonWatched),
    exampleCompleted: Boolean(progress.exampleCompleted),
    questionsCompleted: progress.questionsCompleted,
  });
});

export default router;
