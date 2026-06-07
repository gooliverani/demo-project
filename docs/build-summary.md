# Build Summary — Users & Posts Full-Stack Demo

## What was built
A working full-stack app with a REST API and a React frontend, providing full CRUD for
**users** and **posts** (posts belong to a user). Viewable at **http://localhost:3000**.

- **Backend** (`src/api/`) — Express REST API on port **3001**, in-memory data store seeded
  on startup (3 users, 4 posts). Full CRUD for `/api/users` and `/api/posts`, plus
  `/api/health`. Input validation (400) and not-found handling (404); posts enforce a valid
  `userId` relation.
- **Frontend** (`src/components/`) — React 18 + Vite on port **3000**. Lists users and posts,
  with create / inline-edit / delete forms. The posts form has an author dropdown populated
  from the users list, and posts display the joined author name.
- **Tests** (`tests/`) — 30 Vitest tests: API integration via supertest, component tests via
  React Testing Library. See [tests/report.md](../tests/report.md) — **30/30 passing**.

## Architecture
```
Browser ──> Vite dev server :3000 ──(proxy /api/*)──> Express API :3001 ──> in-memory store
            (React app, HMR)                          (REST, CORS, JSON)
```
- The Vite dev server proxies any `/api/*` request to the Express server, so the frontend
  uses **relative** URLs (`/api/users`) — no hardcoded hosts, no CORS issues in the browser.
- ESM throughout (`"type": "module"`).

## Key decisions
- **Two processes, one command.** Vite (:3000) + Express (:3001) run together via
  `concurrently`. Keeps React hot-reload while the user still views a single URL (:3000).
- **In-memory store.** Zero setup, instant seed data, ideal for a demo. Trade-off: data
  resets on every restart. Swappable for SQLite/Postgres behind the same route handlers.
- **`export default app`, listen only when run directly.** `server.js` exports the configured
  app and binds the port only when executed directly. This lets the test suite drive the app
  with supertest without opening a real socket — fast, isolated API tests.
- **Relation integrity in the API.** Creating/updating a post with a `userId` that doesn't
  exist returns 400, so the frontend can't orphan posts.
- **Frontend updates local state on mutate** rather than re-fetching the whole list, for a
  snappier UI.

## How to run
From the project root (`demo-project/`):

```bash
npm install        # one-time
npm run dev        # starts BOTH servers; open http://localhost:3000
```

Other scripts:
```bash
npm run server     # API only (http://localhost:3001)
npm run client     # frontend only (http://localhost:3000)
npm test           # run the Vitest suite (vitest run)
npm run build      # production build of the frontend
```

Quick API check:
```bash
curl http://localhost:3001/api/health      # {"ok":true}
curl http://localhost:3001/api/users       # seeded users
```

## Project layout
```
demo-project/
  package.json            scripts + dependencies
  vite.config.js          :3000 dev server, /api proxy, vitest config
  index.html              Vite entry
  src/
    main.jsx              React bootstrap
    App.jsx               app shell mounting <Users/> + <Posts/>
    components/           Users.jsx, Posts.jsx, api.js (fetch wrapper)
    api/                  server.js, store.js, routes/users.js, routes/posts.js
  tests/                  api.users.test.js, api.posts.test.js, components.test.jsx, report.md
  docs/                   build-summary.md
```

## How it was built (the team)
Built by a 3-agent team (Claude Sonnet), orchestrated by a lead:
1. **Backend Dev** built the API and published the endpoint contract.
2. **Frontend Dev** consumed that contract to wire up the React UI.
3. **QA** wrote the test suite against the same contract.
The lead owned shared config (package.json, Vite, app shell), relayed the contract between
agents, installed dependencies, ran the suite, and verified the running app end-to-end.

## Known limitations / next steps
- In-memory data resets on restart — add a real database to persist.
- `npm audit` reports advisories in transitive dev dependencies (Vite/test tooling); not
  addressed here. Run `npm audit` before any production use.
- No auth, pagination, or rate limiting — out of scope for the demo.
