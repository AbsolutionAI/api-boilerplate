# Architecture

Express HTTP API with Prisma ORM and JWT auth.

```
Client → Express (helmet, rate-limit) → routes
                              ↓
                     JWT middleware
                              ↓
                     Prisma → SQLite (default) / Postgres
```

## Boundaries
- **Standalone:** clone, `npm i`, `make smoke` / tests — no extra services required
- **Default port:** 4000 (override with `PORT`)

## Layout
- `src/` — app entry and routes
- `prisma/` — schema + seed
- `tests/` — Node test runner
