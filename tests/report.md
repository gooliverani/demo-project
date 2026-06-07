# QA Test Report

**Project:** Users & Posts full-stack demo
**Date:** 2026-06-07
**Runner:** Vitest 2.1.9 (`npm test` → `vitest run`)
**Result:** ✅ **30 / 30 passed** across 3 files — 0 failures, duration ~1.6s

```
 ✓ tests/api.posts.test.js   (9 tests)   70ms
 ✓ tests/api.users.test.js   (11 tests)  100ms
 ✓ tests/components.test.jsx (10 tests)  295ms

 Test Files  3 passed (3)
      Tests  30 passed (30)
```

## Coverage by file

### `tests/api.users.test.js` — 11 passed (supertest against the Express app)
| Test | Result |
|------|--------|
| GET /api/users → 200 + 3 seeded users | ✅ |
| GET /api/users/1 → Alice Chen | ✅ |
| GET /api/users/9999 → 404 | ✅ |
| POST /api/users missing email → 400 | ✅ |
| POST /api/users missing name → 400 | ✅ |
| POST /api/users valid → 201 with id | ✅ |
| Created user appears in GET list | ✅ |
| PUT /api/users/:id updates field → 200 | ✅ |
| PUT non-existent id → 404 | ✅ |
| DELETE /api/users/:id → 204, then gone | ✅ |
| DELETE non-existent id → 404 | ✅ |

### `tests/api.posts.test.js` — 9 passed (supertest against the Express app)
| Test | Result |
|------|--------|
| GET /api/posts → 200 + 4 seeded posts | ✅ |
| GET /api/posts/1 → "Getting Started with Node", userId 1 | ✅ |
| GET /api/posts/9999 → 404 | ✅ |
| POST /api/posts missing body → 400 | ✅ |
| POST /api/posts missing title → 400 | ✅ |
| POST /api/posts with non-existent userId → 400 (relation enforced) | ✅ |
| POST /api/posts valid → 201 | ✅ |
| DELETE /api/posts/:id → 204, then gone | ✅ |
| DELETE non-existent post → 404 | ✅ |

### `tests/components.test.jsx` — 10 passed (React Testing Library, `fetch` mocked)
| Test | Result |
|------|--------|
| Users: renders seeded user name after load | ✅ |
| Users: renders all 3 users | ✅ |
| Users: renders Name/Email inputs in create form | ✅ |
| Users: renders Add User button | ✅ |
| Posts: renders seeded post title after load | ✅ |
| Posts: renders all 4 post titles | ✅ |
| Posts: renders author name joined from users list | ✅ |
| Posts: renders author `<select>` with user options | ✅ |
| Posts: renders Add Post button | ✅ |
| Posts: renders Title input and body textarea | ✅ |

## Live end-to-end smoke checks (manual, against running servers)
Performed by the lead against the running app (Vite :3000 proxying to Express :3001):

| Check | Expected | Actual |
|-------|----------|--------|
| `GET :3001/api/health` | `{ok:true}` | ✅ `{ok:true}` |
| `GET :3001/api/users` | 3 seeded users | ✅ |
| `GET :3000/api/users` (proxy) | same JSON as :3001 | ✅ identical |
| `GET :3000/api/posts` (proxy) | 4 seeded posts | ✅ |
| `GET :3000/` | React HTML served by Vite | ✅ |
| `POST :3000/api/users` Dave Lee | 201 + id 4 | ✅ |
| `POST :3000/api/posts` userId 4 | 201 + id 5, appears in list | ✅ |
| `POST :3000/api/posts` userId 999 | 400 relation error | ✅ `{"error":"User 999 not found"}` |
| `DELETE :3000/api/users/4` | 204 | ✅ |

## Notes / caveats
- **In-memory store:** API tests share one in-memory store within a file; destructive tests create or target their own records to avoid corrupting seed data relied on by read tests. The store resets on server restart.
- **Component tests mock `fetch`:** jsdom has no proxy/network, so component tests stub `global.fetch` per test rather than hitting the real API. The real wiring is covered by the live smoke checks above.
- **Security audit:** `npm install` reports 5 advisories (4 moderate, 1 critical) in transitive dev dependencies. Not addressed — out of scope for this demo, but flagged.

**Verdict: PASS.** All automated tests green and the running app is verified functional end-to-end.
