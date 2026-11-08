import express from 'express';
import cookieParser from 'cookie-parser';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const domain = process.env.AUTH0_DOMAIN;
const audience = process.env.AUTH0_AUDIENCE;
const port = Number(process.env.PORT) || 3000;

if (!domain || !audience) {
  console.error('AUTH0_DOMAIN and AUTH0_AUDIENCE must be set');
  process.exit(1);
}

// Fetches and caches Auth0's public signing keys.
const JWKS = createRemoteJWKSet(new URL(`https://${domain}/.well-known/jwks.json`));

const app = express();
app.use(cookieParser());

// Called by nginx (auth_request) for every gateway request.
// 200 = allow (with X-User-Id), 401 = reject.
app.get('/validate', async (req, res) => {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : req.cookies.access_token;
  if (!token) return res.sendStatus(401);

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: `https://${domain}/`,
      audience,
    });
    res.set('X-User-Id', payload.sub).sendStatus(200);
  } catch {
    res.sendStatus(401);
  }
});

app.get('/health', (_req, res) => res.sendStatus(200));

app.listen(port, () => console.log(`auth service listening on ${port}`));
