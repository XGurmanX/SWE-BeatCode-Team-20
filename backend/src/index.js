
import express from 'express';
import { fileURLToPath } from 'node:url';

import { requireUser } from './middleware/requireUser.js';
import { pool } from './db.js';
import aiRouter from './routes/ai.js';
import meRouter from './routes/me.js';
import unitsRouter from './routes/units.js';
import learningPathRouter from './routes/learningPath.js';
import prerequisitesRouter from './routes/prerequisites.js';

const app = express();
const port = Number(process.env.PORT) || 1234;

// Middleware
app.use(express.json());

// Backend automated health check
app.get('/health', async (_req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', db: 'ok'});
    } catch {
        res.status(503).json({ status: 'error', db: 'down'});
    }
});

// Public static assets (e.g. logo for the Auth0 login page). Mounted before
// requireUser so they can be fetched without a token.
app.use('/api/public', express.static(fileURLToPath(new URL('../public', import.meta.url)), {
  maxAge: '1d',
  fallthrough: false,
}));

// Authentication for all API routes
app.use('/api', requireUser);

// API routes
app.use('/api/me', meRouter);
app.use('/api/units', unitsRouter);
app.use('/api/learning-path', learningPathRouter);
app.use('/api/prerequisites', prerequisitesRouter);
app.use('/api/ai', aiRouter);

// Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    error: 'Not found',
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  if (!err.expose) {
    console.error(err);
  }

  res.status(err.status || 500).json({
    error: err.expose
      ? err.message
      : 'Internal server error',
  });
});

// Start server
app.listen(port, () => {
  console.log(`backend listening on ${port}`);
});
