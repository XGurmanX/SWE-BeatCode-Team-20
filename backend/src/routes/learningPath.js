
import { Router } from 'express';
import { pool } from '../db.js';
import { findOrCreateUser } from '../services/users.js';

const router = Router();

// GET /api/learning-path
router.get('/', async (req, res) => {
  const user = await findOrCreateUser(
    req.auth0Id,
    req.get('authorization')
  );

  const [units] = await pool.query(`
    SELECT
      t.slug AS id,
      t.title,
      COALESCE(p.lessons_done, 0) AS lessonsDone,
      t.lessons_total AS lessonsTotal
    FROM learning_topics t
    LEFT JOIN learning_topic_progress p
      ON p.topic_slug = t.slug
      AND p.user_id = ?
    ORDER BY FIELD(
      t.slug,
      'arrays', 'two-pointer', 'stack', 'sliding-window',
      'binary-search', 'linked-list', 'trees', 'tries',
      'heap', 'backtracking', 'graphs', '1d-dp',
      'intervals', 'greedy', 'advanced-graphs', '2d-dp',
      'bit-manipulation', 'math'
    )
  `, [user.id]);

  res.json({ units });
});

export default router;
