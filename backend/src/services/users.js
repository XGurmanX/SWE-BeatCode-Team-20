import { randomInt } from 'node:crypto';
import { pool } from '../db.js';

const USER_COLUMNS = 'id, auth0_id, username, email, created_at';

async function findByAuth0Id(auth0Id) {
  const [rows] = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE auth0_id = ?`, [auth0Id]);
  return rows[0] ?? null;
}

async function fetchProfile(authorizationHeader) {
  if (!authorizationHeader) return {};
  try {
    const response = await fetch(`https://${process.env.AUTH0_DOMAIN}/userinfo`, {
      headers: { Authorization: authorizationHeader },
    });
    return response.ok ? await response.json() : {};
  } catch {
    return {};
  }
}

function baseUsername(profile) {
  const raw = profile.nickname || profile.email?.split('@')[0] || 'user';
  return raw.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 40) || 'user';
}

export async function findOrCreateUser(auth0Id, authorizationHeader) {
  const existing = await findByAuth0Id(auth0Id);
  if (existing) return existing;

  const profile = await fetchProfile(authorizationHeader);
  const base = baseUsername(profile);
  const email = profile.email ?? null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const username = attempt === 0 ? base : `${base}${randomInt(1000, 10000)}`;
    try {
      await pool.query('INSERT INTO users (auth0_id, username, email) VALUES (?, ?, ?)', [auth0Id, username, email]);
      return await findByAuth0Id(auth0Id);
    } catch (err) {
      if (err.code !== 'ER_DUP_ENTRY') throw err;
      const created = await findByAuth0Id(auth0Id);
      if (created) return created;
      if (err.sqlMessage?.includes('email')) {
        const conflict = new Error('An account with this email already exists (different login method).');
        conflict.status = 409;
        conflict.expose = true;
        throw conflict;
      }
    }
  }
  throw new Error('Could not generate a unique username');
}