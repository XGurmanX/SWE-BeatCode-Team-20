import { Router } from 'express';
import { findOrCreateUser } from '../services/users.js';

const router = Router();

// GET /api/me: the logged-in user's profile. Creates the user row on first call,
// so the frontend should call this right after login.
router.get('/', async (req, res) => {
  const user = await findOrCreateUser(req.auth0Id, req.get('authorization'));
  res.json(user);
});

export default router;
