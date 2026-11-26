import { Router } from 'express';
import { generateFeedback } from '../services/ai.js';

const router = Router();

// POST /api/ai/feedback
router.post('/feedback', async (req, res) => {
  const {
    unitId,
    lessonId,
    problemId,
    code,
    language,
  } = req.body || {};

  // Validate request fields.
  if (
    typeof unitId !== 'string' ||
    !unitId.trim() ||
    typeof lessonId !== 'string' ||
    !lessonId.trim() ||
    !Number.isInteger(problemId) ||
    problemId < 0 ||
    typeof code !== 'string' ||
    !code.trim() ||
    typeof language !== 'string' ||
    !language.trim()
  ) {
    return res.status(400).json({
      error: 'Invalid or missing request fields',
    });
  }

  // Validate input sizes.
  if (
    code.length > 20000 ||
    unitId.length > 100 ||
    lessonId.length > 100 ||
    language.length > 50
  ) {
    return res.status(413).json({
      error: 'Request data is too large',
    });
  }

  try {
    const feedback = await generateFeedback({
      unitId,
      lessonId,
      problemId,
      code,
      language,
    });

    res.json(feedback);
  } catch (error) {
    console.error(
      'AI feedback failed:',
      error.status || error.name
    );

    if (error.status === 404) {
      return res.status(404).json({
        error: 'Problem description not found',
      });
    }

    if (error.status === 409) {
      return res.status(409).json({
        error: 'Multiple matching problems found',
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        error: 'AI usage limit reached',
      });
    }

    if (error.status === 503) {
      return res.status(503).json({
        error: 'AI service temporarily unavailable',
      });
    }

    if (
      error.name === 'TimeoutError' ||
      error.name === 'AbortError'
    ) {
      return res.status(504).json({
        error: 'AI request timed out',
      });
    }

    res.status(502).json({
      error: 'Failed to generate AI feedback',
    });
  }
});

export default router;