
import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// GET /api/prerequisites
router.get('/', async (_req, res) => {
  const [prerequisites] = await pool.query(`
    SELECT
      prerequisite_slug AS \`from\`,
      topic_slug AS \`to\`
    FROM prerequisites
    ORDER BY prerequisite_slug, topic_slug
  `);

  res.json({ prerequisites });
});

export default router;
