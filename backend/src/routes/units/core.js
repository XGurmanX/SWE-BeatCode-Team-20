import { Router } from 'express';
import { pool } from '../../db.js';
import { loadUnit } from './shared.js';

const router = Router();

// GET /api/units
router.get('/', async (_req, res) => {
  const [rows] = await pool.query(
    'SELECT slug AS id, title, description FROM units ORDER BY unit_id'
  );

  const units = await Promise.all(rows.map(loadUnit));
  res.json(units);
});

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

export default router;
