# API Boilerplate — Express + Prisma + JWT

**Production-ready REST API with authentication, database, validation, rate limiting, tests, and Docker.**

## Quick Start

```bash
cp .env.example .env
npm install
npx prisma db push
npm run dev
```

Server runs at `http://localhost:4000`.

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed. `.env` is loaded automatically at startup (Node 20.12+); real environment variables take precedence.

Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | HTTP port |
| `JWT_SECRET` | *(required)* | Secret used to sign JWTs, 32+ random characters. With `NODE_ENV=production` the server refuses to start if it is missing or still a placeholder. |
| `DATABASE_URL` | `file:./dev.db` | Prisma connection string (SQLite by default) |
| `RATE_LIMIT_MAX` | `100` | Max requests per IP per 15-minute window |

To use PostgreSQL:
1. Change `provider` in `prisma/schema.prisma` to `"postgresql"`
2. Set `DATABASE_URL` to your Postgres connection string
3. Run `npx prisma db push`

Or let `node scripts/set-db-provider.js` set the provider from `DATABASE_URL` (`postgres://`/`postgresql://` → `postgresql`, `file:` → `sqlite`), then run `npx prisma generate`.

## Docker

```bash
docker build -t api-boilerplate .
docker run --rm -p 4000:4000 \
  -e DATABASE_URL=file:./dev.db \
  -e JWT_SECRET="$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")" \
  api-boilerplate
```

The image is a multi-stage build on `node:22-alpine`: the build stage installs dependencies and generates the Prisma client, and the runtime stage runs as the non-root `node` user with `NODE_ENV=production` (so a missing or placeholder `JWT_SECRET` refuses to start). `.env` files are excluded from the image; pass configuration with `-e`/`--env-file` at runtime. For Postgres, point `DATABASE_URL` at your database and make sure the Prisma provider is `postgresql` (see above) before building.

## CI

`.github/workflows/ci.yml` runs two jobs on every push and pull request:

- `sqlite` — `npm ci`, `prisma db push`, smoke test, `npm test`.
- `postgres` — starts a `postgres:16` service container, aligns the Prisma provider with `scripts/set-db-provider.js`, pushes the schema to Postgres, checks the `User` table exists, and runs the full test suite against Postgres (`TEST_DATABASE_URL`).

Locally, `npm test` uses a throwaway SQLite database. To run the suite against Postgres:

```bash
DATABASE_URL=postgresql://user:pass@localhost:5432/api_boilerplate node scripts/set-db-provider.js
npx prisma generate
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/api_boilerplate npm test
```

## Features

- **Express** — fast, unopinionated, well-documented
- **Prisma ORM** — type-safe database access (SQLite/Postgres)
- **JWT auth** — signup/login with bcrypt, middleware
- **Zod validation** — request body validation with detailed errors
- **Rate limiting** — configurable per-IP limits
- **Helmet** — security headers
- **Tests** — Node.js native test runner
- **Docker** — multi-stage production Dockerfile (production dependencies only, runs as the non-root `node` user)
- **CI** — GitHub Actions workflow with SQLite and Postgres (service container) jobs

## API

```
GET  /api/health        → health check
POST /api/auth/signup   → create account (email, password, name?)
POST /api/auth/login    → login (email, password)
GET  /api/users/me      → get current user (auth required)
GET  /api/users         → list users (auth required)
```

### Example: signup + login

```bash
# Signup
curl -X POST http://localhost:4000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","password":"password123","name":"Dev"}'

# Login
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dev@example.com","password":"password123"}'

# Authenticated request
curl http://localhost:4000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Scripts

```bash
npm run dev        # start with --watch
npm start          # production start
npm test           # run tests
npm run db:push    # push Prisma schema
npm run db:seed    # seed sample data
npm run db:studio  # open Prisma Studio
```

## License

MIT

## Aspen Grove
Standalone product package (MIT). Meta mesh: [aspen-grove](https://github.com/AbsolutionAI/aspen-grove).  
Third-party checklist: `THIRD_PARTY.md`.
