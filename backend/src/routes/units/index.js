import { Router } from 'express';
import coreRouter from './core.js';
import overviewRouter from './overview.js';
import lessonsRouter from './lessons.js';
import videosRouter from './videos.js';
import exercisesRouter from './exercises.js';
import progressRouter from './progress.js';

const router = Router();

// All route modules keep the /api/units prefix supplied by src/index.js.
router.use(coreRouter);
router.use(overviewRouter);
router.use(lessonsRouter);
router.use(videosRouter);
router.use(exercisesRouter);
router.use(progressRouter);

export default router;
