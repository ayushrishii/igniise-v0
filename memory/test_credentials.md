# igniise — Test Credentials

## Admin CMS Console
- URL: `/admin`
- Email: `ayush@igniise.com`
- Password: `Sovereign-Engineered-2026`
- Auth: JWT delivered as an **httpOnly, Secure, SameSite=Lax cookie** (`access_token`, 12h). The
  backend also accepts `Authorization: Bearer <token>` (login returns the token in the body) for
  API/server-to-server and automated tests. No token is stored in localStorage.
- Seeded idempotently on backend startup from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `/app/backend/.env`.

## Notes
- No public signup. Single admin role. Brute-force lockout after 5 failed attempts.
- Backend auth endpoints: `POST /api/auth/login` (sets cookie), `POST /api/auth/logout` (clears it),
  `GET /api/auth/me`.
- All `/api/admin/*` routes require auth (cookie or Bearer).
