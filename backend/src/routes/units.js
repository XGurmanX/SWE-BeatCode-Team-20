
import { Router } from 'express';
import { pool } from '../db.js';
import { findOrCreateUser } from '../services/users.js';

const router = Router();

// GET /api/units
router.get('/', async (_req, res) => {
  const [rows] = await pool.query(
    'SELECT slug AS id, title, description FROM units ORDER BY unit_id'
  );

  const units = await Promise.all(rows.map(loadUnit));
  res.json(units);
});

// Helper: Load unit with its lessons
async function loadUnit(unit) {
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

// GET /api/units/:unitId
router.get('/:unitId', async (req, res) => {
  const [[unit]] = await pool.query(`
    SELECT slug AS id, title, description
    FROM units
    WHERE slug = ?
  `, [req.params.unitId]);

  if (!unit) {
    return res.status(404).json({
      error: 'Unit not found',
    });
  }

  res.json(await loadUnit(unit));
});

// GET /api/units/:unitId/progress
router.get('/:unitId/progress', async (req, res) => {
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
    JOIN units u ON u.unit_id = l.unit_id
    LEFT JOIN lesson_progress p
      ON p.lesson_id = l.lesson_id
      AND p.user_id = ?
    WHERE u.slug = ?
    ORDER BY l.lesson_id
  `, [
    String(user.id),
    user.id,
    req.params.unitId,
  ]);

  res.json(rows.map(row => ({
    ...row,
    lessonWatched: Boolean(row.lessonWatched),
    exampleCompleted: Boolean(row.exampleCompleted),
  })));
});

// GET /api/units/:unitId/lessons
router.get('/:unitId/lessons', async (req, res) => {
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

  const [rows] = await pool.query(`
    SELECT
      slug AS id,
      title,
      description,
      CONCAT(time_estimate, ' min') AS time_estimate,
      planned_questions AS numQuestions
    FROM lessons
    WHERE unit_id = ?
    ORDER BY lesson_id
  `, [unit.unit_id]);

  res.json(rows);
});

// GET /api/units/:unitId/lessons/:lessonId
router.get('/:unitId/lessons/:lessonId', async (req, res) => {
  const [[lesson]] = await pool.query(`
    SELECT
      l.slug AS id,
      l.title,
      l.description,
      CONCAT(l.time_estimate, ' min') AS time_estimate,
      l.planned_questions AS numQuestions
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

  res.json(lesson);
});

// GET /api/units/:unitId/lessons/:lessonId/video
router.get('/:unitId/lessons/:lessonId/video', async (req, res) => {
  const [[video]] = await pool.query(`
    SELECT
      v.video_id AS id,
      v.title
    FROM lesson_videos v
    JOIN lessons l ON l.lesson_id = v.lesson_id
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
      AND l.slug = ?
  `, [
    req.params.unitId,
    req.params.lessonId,
  ]);

  if (!video) {
    return res.status(404).json({
      error: 'Lesson video not found',
    });
  }

  res.json(video);
});

// GET /api/units/:unitId/lessons/:lessonId/exercises
router.get('/:unitId/lessons/:lessonId/exercises', async (req, res) => {
  const [[lesson]] = await pool.query(`
    SELECT l.lesson_id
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

  const [rows] = await pool.query(`
    SELECT
      slug AS id,
      number,
      title,
      difficulty
    FROM exercises
    WHERE lesson_id = ?
    ORDER BY number, exercise_id
  `, [lesson.lesson_id]);

  res.json(rows);
});

// Helper: Parse MySQL JSON fields
const asJson = value =>
  typeof value === 'string' ? JSON.parse(value) : value;

// GET /api/units/:unitId/lessons/:lessonId/exercises/:exerciseId
router.get('/:unitId/lessons/:lessonId/exercises/:exerciseId', async (req, res) => {
  const [[exercise]] = await pool.query(`
    SELECT
      e.exercise_id,
      e.number,
      e.title,
      e.difficulty,
      e.tags,
      e.description,
      e.examples,
      e.constraints_json
    FROM exercises e
    JOIN lessons l ON l.lesson_id = e.lesson_id
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
      AND l.slug = ?
      AND e.slug = ?
  `, [
    req.params.unitId,
    req.params.lessonId,
    req.params.exerciseId,
  ]);

  if (!exercise) {
    return res.status(404).json({
      error: 'Exercise not found in lesson',
    });
  }

  const [tests] = await pool.query(`
    SELECT id, input_data, expected
    FROM exercise_test_cases
    WHERE exercise_id = ?
    ORDER BY id
  `, [exercise.exercise_id]);

  res.json({
    problem: {
      number: exercise.number,
      title: exercise.title,
      difficulty: exercise.difficulty,
      tags: asJson(exercise.tags) ?? [],
      description: exercise.description,
      examples: asJson(exercise.examples) ?? [],
      constraints: asJson(exercise.constraints_json) ?? [],
    },
    testCases: tests.map(test => ({
      id: test.id,
      input: asJson(test.input_data),
      expected: test.expected,
    })),
  });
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

 // GET /api/units/:unitId/overview
router.get('/:unitId/overview', async (req, res) => {
  const [[unit]] = await pool.query(`
    SELECT
      slug AS id,
      title,
      description
    FROM units
    WHERE slug = ?
  `, [req.params.unitId]);

  if (!unit) {
    return res.status(404).json({
      error: 'Unit not found',
    });
  }

  // Unit details and lesson overviews
  const unitOverview = await loadUnit(unit);

  // Current authenticated user
  const user = await findOrCreateUser(
    req.auth0Id,
    req.get('authorization')
  );

  // Get lesson completion data for calculating totals
  const [lessons] = await pool.query(`
    SELECT
      l.planned_questions AS plannedQuestions,
      COALESCE(p.lesson_watched, 0) AS lessonWatched,
      COALESCE(p.example_completed, 0) AS exampleCompleted,
      COALESCE(p.questions_completed, 0) AS questionsCompleted
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    LEFT JOIN lesson_progress p
      ON p.lesson_id = l.lesson_id
      AND p.user_id = ?
    WHERE u.slug = ?
    ORDER BY l.lesson_id
  `, [user.id, req.params.unitId]);

  const totalLessons = lessons.length;

  const lessonsComplete = lessons.filter(lesson =>
    Boolean(lesson.lessonWatched) &&
    Boolean(lesson.exampleCompleted) &&
    lesson.questionsCompleted >= lesson.plannedQuestions
  ).length;

  const totalExercises = lessons.reduce(
    (total, lesson) => total + lesson.plannedQuestions,
    0
  );

  const exercisesComplete = lessons.reduce(
    (total, lesson) =>
      total + Math.min(
        lesson.questionsCompleted,
        lesson.plannedQuestions
      ),
    0
  );

  res.json({
    ...unitOverview,
    totalLessons,
    lessonsComplete,
    totalExercises,
    exercisesComplete,
  });
});

export default router;
