// The gateway verifies the JWT (via the auth service) and sets X-User-Id to the
// token's "sub" claim. nginx overwrites any X-User-Id the client sends, so this
// header can be trusted AS LONG AS the backend is only reachable through nginx
export function requireUser(req, res, next) {
  const auth0Id = req.get('x-user-id');
  if (!auth0Id) return res.status(401).json({ error: 'Not authenticated' });
  req.auth0Id = auth0Id;
  next();
}
