# igniise — Test Credentials

## Admin CMS Console
- URL: `/admin`
- Email: `ayush@igniise.com`
- Password: `Sovereign-Engineered-2026`
- Auth: JWT (Bearer token, stored in localStorage as `igniise_admin_token`), 12h expiry.
- Seeded idempotently on backend startup from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `/app/backend/.env`.

## Notes
- No public signup. Single admin role.
- Backend auth endpoints: `POST /api/auth/login`, `GET /api/auth/me`.
- All `/api/admin/*` routes require `Authorization: Bearer <token>`.
