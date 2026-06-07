# Users & Posts — Full-Stack Demo

A small full-stack app with a REST API and a React frontend, providing full CRUD for
**users** and **posts** (each post belongs to a user). Built as a clean, runnable demo.

## Stack

- **Backend** — Express REST API on port `3001`, in-memory seeded store (3 users, 4 posts).
- **Frontend** — React 18 + Vite on port `3000`, with list / create / inline-edit / delete UI.
- **Tests** — Vitest: API integration via supertest + component tests via React Testing Library.

The Vite dev server proxies `/api/*` to Express, so the frontend uses relative URLs — no
CORS config, no hardcoded hosts.

```
Browser ──> Vite :3000 ──(proxy /api/*)──> Express :3001 ──> in-memory store
```

## Run

```bash
npm install      # one-time
npm run dev      # starts both servers; open http://localhost:3000
```

Other scripts:

```bash
npm run server   # API only  (http://localhost:3001)
npm run client   # frontend only (http://localhost:3000)
npm test         # run the Vitest suite (30 tests)
npm run build    # production build of the frontend
```

## API

Base URL `http://localhost:3001` (or `/api` via the frontend proxy). All JSON; `:id` is an integer.

| Method | Path | Body | Notes |
|--------|------|------|-------|
| GET | `/api/health` | — | `{ ok: true }` |
| GET | `/api/users` | — | list users |
| GET | `/api/users/:id` | — | one user, `404` if missing |
| POST | `/api/users` | `{ name, email }` | `400` if a field is missing |
| PUT | `/api/users/:id` | `{ name?, email? }` | partial update |
| DELETE | `/api/users/:id` | — | `204`, `404` if missing |
| GET | `/api/posts` | — | list posts |
| GET | `/api/posts/:id` | — | one post, `404` if missing |
| POST | `/api/posts` | `{ title, body, userId }` | `400` if a field is missing or `userId` is invalid |
| PUT | `/api/posts/:id` | `{ title?, body?, userId? }` | partial update |
| DELETE | `/api/posts/:id` | — | `204`, `404` if missing |

## Project layout

```
src/
  main.jsx, App.jsx       React bootstrap + app shell
  components/             Users.jsx, Posts.jsx, api.js (fetch wrapper)
  api/                    server.js, store.js, routes/users.js, routes/posts.js
tests/                    API + component tests, report.md
docs/                     build-summary.md
```

## Notes

- The in-memory store resets on every restart.
- `server.js` exports the configured app and binds the port only when run directly, so the
  test suite drives it with supertest without opening a socket.
- See [`docs/build-summary.md`](docs/build-summary.md) for design decisions and
  [`tests/report.md`](tests/report.md) for the test results.

## License

[MIT](LICENSE)
