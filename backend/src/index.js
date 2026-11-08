import express from 'express';
import { requireUser } from './middleware/requireUser.js';
import meRouter from './routes/me.js';

const port = Number(process.env.PORT) || 1234;
const app = express();

app.use(express.json());

// Every /api route requires a user verified by the gateway.
app.use('/api', requireUser);
app.use('/api/me', meRouter);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

// Express 5 forwards errors from async handlers here.
app.use((err, _req, res, _next) => {
  if (!err.expose) console.error(err);
  res.status(err.status || 500).json({ error: err.expose ? err.message : 'Internal server error' });
});

app.listen(port, () => console.log(`backend listening on ${port}`));
