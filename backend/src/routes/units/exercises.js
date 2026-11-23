
import { Router } from 'express';
import { pool } from '../../db.js';

const router = Router();

// GET /api/units/:unitId/lessons/:lessonId/exercises
router.get('/:unitId/lessons/:lessonId/exercises', async (req, res) => {
  const [[lesson]] = await pool.query(`
    SELECT l.lesson_id
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ?
      AND l.slug = ?
  `, [req.params.unitId, req.params.lessonId]);

  if (!lesson) {
    return res.status(404).json({
      error: 'Lesson not found in unit',
    });
  }

  const [rows] = await pool.query(`
    SELECT
      number,
      title,
      difficulty
    FROM exercises
    WHERE lesson_id = ?
    ORDER BY number, exercise_id
  `, [lesson.lesson_id]);

  res.json(rows);
});

const asJson = value =>
  typeof value === 'string' ? JSON.parse(value) : value;

// GET /api/units/:unitId/lessons/:lessonId/exercises/:number
router.get('/:unitId/lessons/:lessonId/exercises/:number', async (req, res) => {
  const number = Number(req.params.number);

  if (!Number.isSafeInteger(number) || number < 1) {
    return res.status(400).json({
      error: 'Invalid exercise number',
    });
  }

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
      AND e.number = ?
  `, [
    req.params.unitId,
    req.params.lessonId,
    number,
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

export default router;
