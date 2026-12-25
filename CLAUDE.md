# CLAUDE.md — BookEase Project Instructions

These are the persistent instructions for any AI assistant (and any developer) working on BookEase.
Read this file first, then the document that matches your task.

## 1. What this project is

BookEase is a beginner-friendly, full-stack appointment booking website for **one salon**, with an
**AI Beauty Advisor** that recommends up to three existing services within a customer's budget.

| Document | Read it when |
|---|---|
| [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) | You need product requirements, user journeys, acceptance criteria |
| [ARCHITECTURE.md](ARCHITECTURE.md) | You are writing or changing code (structure, models, APIs, auth, AI, deploy) |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | You start a task — find the current phase and its checks |
| [SECURITY.md](SECURITY.md) | Always — these rules are mandatory |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deploying to Vercel + Render + Atlas (done manually by the user) |
| [STYLE.md](STYLE.md) | You build or change anything visible in the frontend |

**Precedence:** if documents disagree, this order wins:
`SECURITY.md` → `CLAUDE.md` → `ARCHITECTURE.md` → `STYLE.md` → `IMPLEMENTATION_PLAN.md` → `docs/PROJECT_PLAN.md`.
(Example: PROJECT_PLAN.md mentions storing the JWT in `localStorage`; this is **replaced** by HTTP-only cookies.)

## 2. Repository layout

```
BookEase/
├── frontend/   React + Vite + JavaScript + Tailwind CSS v4  (deploys to Vercel)
├── backend/    Node.js + Express 5 + Mongoose, ES modules    (deploys to Render)
├── docs/       Product plan
└── *.md        Project instructions (this file and friends)
```

Frontend and backend are **separate npm projects**. Run npm commands inside the correct folder.
Never import backend code into the frontend or vice versa.

## 3. Technology rules

**Use:** JavaScript only · React (functional components + Hooks) · Vite · Tailwind CSS v4 · Lucide React ·
React Router · Axios · Node.js · Express 5 · MongoDB + Mongoose · Zod · bcryptjs · jsonwebtoken ·
cookie-parser · helmet · cors · official `openai` SDK.

**Do not use:** TypeScript · Next.js · Redux (or any global state library) · class components ·
CSS-in-JS · UI component kits · date libraries (moment, dayjs, date-fns) · ORMs other than Mongoose ·
LangChain or agent frameworks · vector databases.

**Approved dependencies** — adding anything not on this list requires asking the user first and
explaining why it is needed:

| Project | Runtime dependencies | Dev dependencies |
|---|---|---|
| backend | `express`, `mongoose`, `zod`, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `dotenv`, `express-rate-limit`, `openai` | `nodemon` |
| frontend | `react`, `react-dom`, `react-router`, `axios`, `lucide-react` | `tailwindcss`, `@tailwindcss/vite`, existing Vite/ESLint packages |

Notes:
- Node.js v24 is used. The backend loads `backend/.env` with `dotenv` (imported once in
  `config/env.js`) and restarts in development with `nodemon` (`npm run dev`).
- Rate limiting uses `express-rate-limit` (`backend/middleware/rateLimiter.js`).
- Tests use Node's built-in test runner (`node --test`) — no Jest/Mocha.

## 4. Engineering rules

### General
1. JavaScript only. No TypeScript files, no JSDoc type gymnastics.
2. Keep code **readable and beginner-friendly**: clear names, small functions, short comments that
   explain *why*, not *what*. Prefer plain `async/await` and `if` statements over clever abstractions.
3. Avoid unnecessary dependencies and complex patterns (no repositories, DI containers, factories,
   event buses, generic base classes).
4. One responsibility per file. Keep files under ~200 lines where reasonable.
5. Use `camelCase` for variables/functions, `PascalCase` for React components and Mongoose models,
   `UPPER_SNAKE_CASE` for constants and env variables.

### Backend
6. ES modules only (`"type": "module"`, `import`/`export`, include `.js` in relative imports).
7. Structure: `routes → middleware → controllers → models`. Business logic that is shared or complex
   (time conversion, AI) goes in `backend/services/` or `backend/utils/`. Backend folders live at the
   root of `backend/` (no `src/` folder); `server.js` connects to MongoDB, then starts `app.js`.
8. Validate **every** incoming body, query and params with Zod before using it.
9. REST only, JSON only, response shape `{ success, data }` / `{ success, message, errors }`.
10. Authentication and role checks are enforced **on the backend** for every protected route.
11. Public registration always creates `role: "customer"`. Admins are created only by a seed script.
12. Duplicate bookings are prevented by a **unique partial index** in MongoDB, not only by code checks.
13. All OpenAI calls happen in the backend. AI output is validated with Zod and against the database
    before it is used.
14. Store timestamps in UTC; the salon timezone is `Asia/Kolkata`.

### Frontend
15. Functional components and Hooks only. Global state only for auth (`AuthContext`).
16. All HTTP calls go through the single Axios instance in `src/api/client.js` with
    `withCredentials: true`. Never call `fetch`/Axios directly from components.
17. Follow [STYLE.md](STYLE.md) for every visual decision. Use Tailwind classes; no inline style objects,
    no new CSS files except `src/index.css`.
18. Frontend route guards are for UX only — never rely on them for security.

## 5. Secrets and credentials (mandatory)

- Whenever a secret or external credential is needed, add the variable to the correct `.env.example`
  with an **empty value** and a comment explaining it. The user will create `.env` and paste the real
  value themselves.
- **Never ask the user to paste secrets into the conversation.**
- **Never read, print, log, copy or modify real `.env` files or secret values.** If you need to know
  whether a variable is set, ask the user or check for its *presence* in code only.
- Never hard-code secrets, connection strings or API keys, not even as "temporary" defaults.
- See [SECURITY.md](SECURITY.md) for the full list.

## 6. How to work on a task

1. Open [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and find the phase you were asked to do.
2. **Work only on the requested phase.** Do not start the next phase, and do not modify unrelated
   functionality, files or styling.
3. If a requirement is unclear, or a choice belongs to the user, ask before proceeding.
4. **Ask before destructive operations**: deleting files/folders, dropping or wiping database data,
   rewriting git history, force-pushing, removing dependencies, overwriting user-edited files.
5. Run the phase's verification checks (lint, build, tests, manual API calls) before saying it is done.
   Report honestly what passed, what failed, and what was not checked.
6. Update the **Progress Tracker** in IMPLEMENTATION_PLAN.md at the end of the phase (status, date,
   short notes).
7. **Never deploy automatically** and never create paid resources (paid plans, cloud services, domains).
   Deployment steps are done by the user.
8. Do not commit or push unless the user asks.

## 7. Useful commands

| Where | Command | Purpose |
|---|---|---|
| `frontend/` | `npm run dev` | Start Vite dev server (http://localhost:5173) |
| `frontend/` | `npm run lint` | ESLint |
| `frontend/` | `npm run build` | Production build (must pass before a phase is done) |
| `backend/` | `npm run dev` | Start API with `nodemon` (http://localhost:5000) |
| `backend/` | `npm start` | Start API without watch |
| `backend/` | `npm test` | Node built-in test runner (DB tests need `MONGODB_TEST_URI`, else skipped) |
| `backend/` | `npm run create-admin` | Create the admin user from `ADMIN_*` env variables |
| `backend/` | `npm run update-admin` | Change the existing admin's name/email/password to the `ADMIN_*` values |
| `backend/` | `npm run seed` | Insert sample services + 7 days of slots (idempotent, never deletes) |

(All of these exist now — see IMPLEMENTATION_PLAN.md for what each phase adds.)
