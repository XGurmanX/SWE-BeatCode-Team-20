import { randomInt } from 'node:crypto';
import { pool } from '../db.js';

const USER_COLUMNS = `
  u.id, u.auth0_id, u.username, u.email, u.total_xp, u.created_at,
  l.name AS league
`;

async function findByAuth0Id(auth0Id) {
  const [rows] = await pool.query(
    `SELECT ${USER_COLUMNS} FROM users u JOIN leagues l ON l.id = u.league_id WHERE u.auth0_id = ?`,
    [auth0Id],
  );
  return rows[0] ?? null;
}

// Access tokens don't include email/name, so ask Auth0 using the user's own token.
// Returns {} if unavailable (e.g. machine-to-machine test tokens).
async function fetchProfile(authorizationHeader) {
  if (!authorizationHeader) return {};
  try {
    const res = await fetch(`https://${process.env.AUTH0_DOMAIN}/userinfo`, {
      headers: { Authorization: authorizationHeader },
    });
    return res.ok ? await res.json() : {};
  } catch {
    return {};
  }
}

function baseUsername(profile) {
  const raw = profile.nickname || profile.email?.split('@')[0] || 'user';
  const clean = raw.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40);
  return clean || 'user';
}

/**
 * Returns the local user for an Auth0 id, creating the row on first login.
 */
export async function findOrCreateUser(auth0Id, authorizationHeader) {
  const existing = await findByAuth0Id(auth0Id);
  if (existing) return existing;

  const profile = await fetchProfile(authorizationHeader);
  const base = baseUsername(profile);
  const email = profile.email ?? null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const username = attempt === 0 ? base : `${base}${randomInt(1000, 10000)}`;
    try {
      await pool.query('INSERT INTO users (auth0_id, username, email) VALUES (?, ?, ?)', [
        auth0Id,
        username,
        email,
      ]);
      return findByAuth0Id(auth0Id);
    } catch (err) {
      if (err.code !== 'ER_DUP_ENTRY') throw err;

      // A parallel request already created this user.
      const created = await findByAuth0Id(auth0Id);
      if (created) return created;

      if (err.sqlMessage?.includes('email')) {
        const conflict = new Error('An account with this email already exists (different login method).');
        conflict.status = 409;
        conflict.expose = true;
        throw conflict;
      }
      // Otherwise the username was taken: retry with a random suffix.
    }
  }
  throw new Error('Could not generate a unique username');
}
