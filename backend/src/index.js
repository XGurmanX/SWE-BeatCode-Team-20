import express from 'express';
import { requireUser } from './middleware/requireUser.js';
import meRouter from './routes/me.js';
import unitsRouter from './routes/units.js';
import learningPathRouter from './routes/learningPath.js';

const port = Number(process.env.PORT) || 1234;
const app = express();
app.use(express.json());

// All API endpoints are behind the authenticated Nginx gateway.
app.use('/api', requireUser);
app.use('/api/me', meRouter);
app.use('/api/units', unitsRouter);
app.use('/api/learning-path', learningPathRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  if (!err.expose) console.error(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Internal server error' });
});
app.listen(port, () => console.log(`backend listening on ${port}`));