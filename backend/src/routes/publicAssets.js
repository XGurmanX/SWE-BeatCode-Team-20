import express from 'express';
import { fileURLToPath } from 'node:url';

// Public, unauthenticated static assets (e.g. the logo shown on the Auth0
// Universal Login page, which is fetched before the user has a token).
//
// Served at /api/public/<file> from backend/public/. The gateway has a matching
// `location /api/public/` block that skips auth_request.
//
// Anything placed in backend/public/ is readable by anyone, so only put
// public files here.
const publicDir = fileURLToPath(new URL('../../public', import.meta.url));

const router = express.Router();

router.use(express.static(publicDir, {
  maxAge: '1d',
  fallthrough: false, // missing file -> 404, never falls into authenticated routes
}));

export default router;
