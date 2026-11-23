import { Router } from 'express';
import { pool } from '../../db.js';

const router = Router();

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

export default router;
