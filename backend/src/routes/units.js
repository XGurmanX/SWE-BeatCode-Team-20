import { Router } from 'express';
import { pool } from '../db.js';
import { findOrCreateUser } from '../services/users.js';

const router = Router();

// GET /api/units: array of UnitOverview objects.
router.get('/', async (_req, res) => {
  const [rows] = await pool.query('SELECT slug AS id, title, description FROM units ORDER BY unit_id');
  const units = await Promise.all(rows.map(loadUnit));
  res.json(units);
});

async function loadUnit(unit) {
  const [lessons] = await pool.query(`
    SELECT l.slug AS id, l.title, l.description,
           CONCAT(l.time_estimate, ' min') AS time_estimate,
           l.planned_questions AS numQuestions
    FROM lessons l JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ? ORDER BY l.lesson_id`, [unit.id]);
  return { ...unit, lessonOverviews: lessons };
}

// GET /api/units/:unitId: one UnitOverview.
router.get('/:unitId', async (req, res) => {
  const [[unit]] = await pool.query('SELECT slug AS id, title, description FROM units WHERE slug = ?', [req.params.unitId]);
  if (!unit) return res.status(404).json({ error: 'Unit not found' });
  res.json(await loadUnit(unit));
});

// GET /api/units/:unitId/progress: UserLessonData[]. No mock user IDs.
router.get('/:unitId/progress', async (req, res) => {
  const user = await findOrCreateUser(req.auth0Id, req.get('authorization'));
  const [rows] = await pool.query(`
    SELECT l.slug AS lessonid, CAST(? AS CHAR) AS userid,
           COALESCE(p.lesson_watched, 0) AS lessonWatched,
           COALESCE(p.example_completed, 0) AS exampleCompleted,
           COALESCE(p.questions_completed, 0) AS questionsCompleted
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    LEFT JOIN lesson_progress p ON p.lesson_id = l.lesson_id AND p.user_id = ?
    WHERE u.slug = ? ORDER BY l.lesson_id`,
    [String(user.id), user.id, req.params.unitId]);
  res.json(rows.map(r => ({ ...r, lessonWatched: Boolean(r.lessonWatched), exampleCompleted: Boolean(r.exampleCompleted) })));
});

// All nested lookups constrain the unit, lesson, and exercise together.
// Slugs are only required to be unique within their parent.
router.get('/:unitId/lessons', async (req, res) => {
  const [[unit]] = await pool.query('SELECT unit_id FROM units WHERE slug = ?', [req.params.unitId]);
  if (!unit) return res.status(404).json({ error: 'Unit not found' });
  const [rows] = await pool.query(`
    SELECT slug AS id, title, description,
           CONCAT(time_estimate, ' min') AS time_estimate,
           planned_questions AS numQuestions
    FROM lessons WHERE unit_id = ? ORDER BY lesson_id`, [unit.unit_id]);
  res.json(rows);
});

router.get('/:unitId/lessons/:lessonId', async (req, res) => {
  const [[lesson]] = await pool.query(`
    SELECT l.slug AS id, l.title, l.description,
           CONCAT(l.time_estimate, ' min') AS time_estimate,
           l.planned_questions AS numQuestions
    FROM lessons l JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ? AND l.slug = ?`, [req.params.unitId, req.params.lessonId]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found in unit' });
  res.json(lesson);
});

router.get('/:unitId/lessons/:lessonId/video', async (req, res) => {
  const [[video]] = await pool.query(`
    SELECT v.video_id AS id, v.title
    FROM lesson_videos v
    JOIN lessons l ON l.lesson_id = v.lesson_id
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ? AND l.slug = ?`, [req.params.unitId, req.params.lessonId]);
  if (!video) return res.status(404).json({ error: 'Lesson video not found' });
  res.json(video);
});

router.get('/:unitId/lessons/:lessonId/exercises', async (req, res) => {
  const [[lesson]] = await pool.query(`
    SELECT l.lesson_id FROM lessons l JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ? AND l.slug = ?`, [req.params.unitId, req.params.lessonId]);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found in unit' });
  const [rows] = await pool.query(`
    SELECT slug AS id, number, title, difficulty FROM exercises
    WHERE lesson_id = ? ORDER BY number, exercise_id`, [lesson.lesson_id]);
  res.json(rows);
});

const asJson = value => typeof value === 'string' ? JSON.parse(value) : value;

router.get('/:unitId/lessons/:lessonId/exercises/:exerciseId', async (req, res) => {
  const [[exercise]] = await pool.query(`
    SELECT e.exercise_id, e.number, e.title, e.difficulty, e.tags,
           e.description, e.examples, e.constraints_json
    FROM exercises e
    JOIN lessons l ON l.lesson_id = e.lesson_id
    JOIN units u ON u.unit_id = l.unit_id
    WHERE u.slug = ? AND l.slug = ? AND e.slug = ?`,
    [req.params.unitId, req.params.lessonId, req.params.exerciseId]);
  if (!exercise) return res.status(404).json({ error: 'Exercise not found in lesson' });
  const [tests] = await pool.query(`
    SELECT id, input_data, expected FROM exercise_test_cases
    WHERE exercise_id = ? ORDER BY id`, [exercise.exercise_id]);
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
    testCases: tests.map(t => ({
      id: t.id, input: asJson(t.input_data), expected: t.expected,
    })),
  });
});

export default router;