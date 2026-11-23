import { Router } from 'express';
import { pool } from '../../db.js';
import { findOrCreateUser } from '../../services/users.js';
import { loadUnit } from './shared.js';

const router = Router();

// GET /api/units/:unitId/overview
// Return each lesson with its user's progress fields flattened.
router.get('/:unitId/overview', async (req, res) => {
  const [[unit]] = await pool.query(`
    SELECT slug AS id, title, description
    FROM units
    WHERE slug = ?
  `, [req.params.unitId]);

  if (!unit) {
    return res.status(404).json({ error: 'Unit not found' });
  }

  const user = await findOrCreateUser(req.auth0Id, req.get('authorization'));
  const unitOverview = await loadUnit(unit);

  const [progressRows] = await pool.query(`
    SELECT
      l.slug AS lessonid,
      l.planned_questions AS plannedQuestions,
      COALESCE(p.lesson_watched, 0) AS lessonWatched,
      COALESCE(p.example_completed, 0) AS exampleCompleted,
      COALESCE(p.questions_completed, 0) AS questionsCompleted
    FROM lessons l
    JOIN units u ON u.unit_id = l.unit_id
    LEFT JOIN lesson_progress p
      ON p.lesson_id = l.lesson_id AND p.user_id = ?
    WHERE u.slug = ?
    ORDER BY l.lesson_id
  `, [user.id, req.params.unitId]);

  const progressByLesson = new Map(
    progressRows.map(row => [row.lessonid, row])
  );


  const lessonOverviews = unitOverview.lessonOverviews.map(lesson => {
    const progress = progressByLesson.get(lesson.id);

    const lessonWatched = Boolean(progress?.lessonWatched);
    const exampleCompleted = Boolean(progress?.exampleCompleted);
    const questionsCompleted = progress?.questionsCompleted ?? 0;
    const plannedQuestions = progress?.plannedQuestions ?? 0;

    const completed =
      lessonWatched &&
      exampleCompleted &&
      questionsCompleted >= plannedQuestions;

    const started =
      lessonWatched ||
      exampleCompleted ||
      questionsCompleted > 0;

    const status = completed
      ? 'completed'
      : started
        ? 'in-progress'
        : 'not-started';

    return {
      ...lesson,
      userid: String(user.id),
      lessonWatched,
      exampleCompleted,
      questionsCompleted,
      status,
    };
  });

  const totalLessons = progressRows.length;
  const lessonsComplete = progressRows.filter(row =>
    Boolean(row.lessonWatched) &&
    Boolean(row.exampleCompleted) &&
    row.questionsCompleted >= row.plannedQuestions
  ).length;

  // These totals refer to planned questions, not populated exercise rows.
  const totalExercises = progressRows.reduce(
    (sum, row) => sum + row.plannedQuestions, 0
  );
  const exercisesComplete = progressRows.reduce(
    (sum, row) => sum + Math.min(row.questionsCompleted, row.plannedQuestions), 0
  );

  res.json({
    ...unitOverview,
    lessonOverviews,
    totalLessons,
    lessonsComplete,
    totalExercises,
    exercisesComplete,
  });
});

export default router;
