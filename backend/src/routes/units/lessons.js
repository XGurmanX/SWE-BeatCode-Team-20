import { Router } from 'express';
import { pool } from '../../db.js';

const router = Router();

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

export default router;
