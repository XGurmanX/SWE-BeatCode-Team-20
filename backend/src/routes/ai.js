import { Router } from 'express';
import { generateFeedback } from '../services/ai.js';

const router = Router();

// POST /api/ai/feedback
router.post('/feedback', async (req, res) => {
  if (
    !req.body ||
    typeof req.body !== 'object' ||
    Array.isArray(req.body) ||
    Object.keys(req.body).length === 0
  ) {
    return res.status(400).json({
      error: 'Invalid request data',
    });
  }

  if (JSON.stringify(req.body).length > 50000) {
    return res.status(413).json({
      error: 'Request is too large',
    });
  }

  try {
    const feedback = await generateFeedback(req.body);

    res.json(feedback);
  } catch (error) {
    console.error('AI request failed:', error.status || error.name);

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