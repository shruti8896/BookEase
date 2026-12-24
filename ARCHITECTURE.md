# BookEase — Architecture

This document explains **how** BookEase is built. For **what** it does, see
[docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md). Security rules are in [SECURITY.md](SECURITY.md).

---

## 1. Big picture

```
 Browser
   │  https://bookease.vercel.app            (one origin for the user)
   ▼
 Vercel ── serves React build (static files)
   │
   │  /api/*  →  rewrite (proxy)  →  https://bookease-api.onrender.com/api/*
   ▼
 Render ── Express API (Node.js)
   │            │
   │            └── OpenAI API  (server-to-server, API key only here)
   ▼
 MongoDB Atlas
```

**Why the `/api` proxy?** The browser only ever talks to the Vercel domain, so the auth cookie is a
normal **first-party** cookie. This avoids cross-site cookie problems (Safari and other browsers block
third-party cookies) and means we can use `SameSite=Lax` cookies. In development, Vite's dev-server
proxy does the same job.

| Environment | Frontend | API calls go to | Proxied to |
|---|---|---|---|
| Development | http://localhost:5173 | `/api/...` | http://localhost:5000 (Vite proxy) |
| Production | Vercel URL | `/api/...` | Render URL (Vercel rewrite) |

---

## 2. Frontend structure (`frontend/`)

```
frontend/
├── index.html               # Google Fonts link, <title>BookEase</title>
├── vite.config.js           # react() + tailwindcss() plugins, /api proxy for dev
├── vercel.json              # /api rewrite to Render + SPA fallback (added in deployment phase)
├── .env.example
└── src/
    ├── main.jsx             # BrowserRouter + AuthProvider + <App />
    ├── App.jsx              # All <Routes>
    ├── index.css            # @import "tailwindcss"; @theme tokens from STYLE.md
    ├── api/
    │   ├── client.js        # the ONLY axios instance
    │   ├── authApi.js
    │   ├── servicesApi.js
    │   ├── slotsApi.js
    │   ├── appointmentsApi.js
    │   ├── adminApi.js
    │   └── aiApi.js
    ├── context/
    │   └── AuthContext.jsx  # user, loading, login(), register(), logout()
    ├── hooks/
    │   └── useAuth.js       # shortcut for useContext(AuthContext)
    ├── components/
    │   ├── layout/          # Navbar, Footer, PageLayout, AdminLayout
    │   ├── ui/              # Button, Input, Select, Textarea, Card, Badge, Modal, Spinner, EmptyState, Alert
    │   └── routes/          # ProtectedRoute, AdminRoute, GuestRoute
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ServicesPage.jsx
    │   ├── LoginPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── BookPage.jsx
    │   ├── MyAppointmentsPage.jsx
    │   ├── AdvisorPage.jsx
    │   ├── NotFoundPage.jsx
    │   └── admin/
    │       ├── DashboardPage.jsx
    │       ├── ManageServicesPage.jsx
    │       ├── ManageSlotsPage.jsx
    │       └── AppointmentsPage.jsx
    └── utils/
        ├── format.js        # formatIST(), formatDateIST(), formatTimeIST(), formatINR()
        └── constants.js     # categories, status labels
```

### 2.1 Routes

| Path | Page | Guard |
|---|---|---|
| `/` | HomePage | — |
| `/services` | ServicesPage | — |
| `/login`, `/register` | Login/RegisterPage | GuestRoute |
| `/book?serviceId=` | BookPage | ProtectedRoute (customer) |
| `/my-appointments` | MyAppointmentsPage | ProtectedRoute (customer) |
| `/advisor` | AdvisorPage | ProtectedRoute (customer) |
| `/admin` | DashboardPage | AdminRoute |
| `/admin/services` | ManageServicesPage | AdminRoute |
| `/admin/slots` | ManageSlotsPage | AdminRoute |
| `/admin/appointments` | AppointmentsPage | AdminRoute |
| `*` | NotFoundPage | — |

### 2.2 Data fetching pattern

- Each page fetches its own data in `useEffect` (or an event handler) via the `src/api/*` functions.
- Each page keeps three pieces of state: `data`, `loading`, `error`.
- No caching library. After a mutation (book, cancel, edit), re-fetch the list.

### 2.3 Axios client (`src/api/client.js`)

- `baseURL: import.meta.env.VITE_API_BASE_URL || "/api"`
- `withCredentials: true` (sends the HTTP-only cookie)
- Response interceptor: unwrap `{ success, data }`; on `401` clear the user in AuthContext.
- Errors are converted to a simple `{ message, errors }` object that components can display.

---

## 3. Backend structure (`backend/`)

```
backend/
├── package.json            # "type": "module"; scripts: dev (nodemon), start (node)
├── .env.example            # committed — variable names, secrets left empty
├── .env                    # NOT committed — real values, filled in by the user
├── server.js           # connect DB first, then app.listen(PORT)
├── app.js              # create express app, global middleware, mount routes, error handler
├── config/
│   ├── env.js          # reads process.env, checks required vars exist, exports config object
│   └── db.js           # mongoose.connect()
├── constants.js        # SLOT_MINUTES = 30, SALON_TIMEZONE, ROLES, STATUSES, CATEGORIES
├── models/
│   ├── User.js
│   ├── Service.js
│   ├── Slot.js
│   └── Appointment.js
├── schemas/            # Zod schemas, one file per resource
│   ├── authSchemas.js
│   ├── serviceSchemas.js
│   ├── slotSchemas.js
│   ├── appointmentSchemas.js
│   └── aiSchemas.js
├── middleware/
│   ├── requireAuth.js  # reads cookie, verifies JWT, loads user → req.user
│   ├── requireRole.js  # requireRole("admin")
│   ├── validate.js     # validate({ body, query, params }) using Zod
│   ├── checkOrigin.js  # CSRF protection for state-changing requests
│   ├── rateLimiter.js  # express-rate-limit limiters (general API, login, AI)
│   ├── notFound.js
│   └── errorHandler.js
├── controllers/
│   ├── authController.js
│   ├── serviceController.js
│   ├── slotController.js
│   ├── appointmentController.js
│   ├── adminController.js        # dashboard
│   └── aiController.js
├── routes/
│   ├── index.js                  # mounts everything under /api
│   ├── authRoutes.js
│   ├── serviceRoutes.js
│   ├── slotRoutes.js
│   ├── appointmentRoutes.js
│   ├── adminRoutes.js            # all /api/admin/* (requireAuth + requireRole("admin") once)
│   └── aiRoutes.js
├── services/
│   └── aiAdvisor.js              # prompt building, OpenAI call, output validation
├── utils/
│   ├── ApiError.js               # class ApiError extends Error { statusCode, errors }
│   ├── jwt.js                    # signToken(), verifyToken()
│   ├── cookies.js                # setAuthCookie(), clearAuthCookie()
│   └── time.js                   # IST ↔ UTC helpers
├── scripts/
│   ├── seedAdmin.js
│   └── seedServices.js
└── tests/                        # node --test
    ├── time.test.js
    └── aiAdvisor.test.js
```

### 3.1 Request lifecycle

```
Request
  → helmet() → cors({ origin: FRONTEND_URL }) → express.json({ limit: "10kb" }) → cookieParser()
  → apiLimiter (all /api routes) → checkOrigin (non-GET only)
  → router  →  [requireAuth] → [requireRole] → validate(zodSchema) → controller
  → controller uses models / services, throws ApiError on problems
  → response { success: true, data }
  ↘ errorHandler turns any thrown error into { success: false, message, errors }
```

Express 5 automatically forwards errors thrown in `async` handlers to the error handler, so controllers
**do not need try/catch or an asyncHandler wrapper**. Express 5 notes:
- `req.query` is read-only → `validate` stores parsed values in `req.validated = { body, query, params }`.
- Wildcard routes need a name (e.g. `/*splat`), not a bare `*`.

### 3.2 Layer responsibilities

| Layer | Does | Does not |
|---|---|---|
| Route | URL + HTTP method, attaches middleware and controller | Contain logic |
| Middleware | Auth, roles, validation, CSRF, rate limit, errors | Talk to OpenAI or contain business rules |
| Controller | Business rules, calls models/services, sends response | Parse raw input (Zod already did) |
| Model | Schema, indexes, simple field rules | Know about HTTP |
| Service/Util | Reusable logic (time, AI, JWT) | Know about `req`/`res` |

---

## 4. Database models (MongoDB + Mongoose)

All schemas use `{ timestamps: true }`. All `Date` fields are UTC.

### 4.1 User
| Field | Type | Notes |
|---|---|---|
| name | String | required, trim, 2–60 |
| email | String | required, unique, lowercase, trim |
| phone | String | required, 10-digit Indian mobile |
| passwordHash | String | required, `select: false` |
| role | String | `customer` \| `admin`, default `customer` |

### 4.2 Service
| Field | Type | Notes |
|---|---|---|
| name | String | required, trim, 2–80, unique (collation case-insensitive) |
| description | String | required, max 500 |
| category | String | `Hair`, `Skin`, `Nails`, `Makeup`, `Spa`, `Other` |
| price | Number | integer rupees ≥ 1 |
| isActive | Boolean | default `true` |

No duration field — every service is `SLOT_MINUTES = 30`. Services are never hard-deleted.

### 4.3 Slot
| Field | Type | Notes |
|---|---|---|
| startAt | Date | UTC, unique, on :00 or :30 IST |
| endAt | Date | startAt + 30 min |
| dateKey | String | IST date `YYYY-MM-DD`, indexed |
| isEnabled | Boolean | default `true` |

"Available" is computed: enabled + future + no active appointment.

### 4.4 Appointment
| Field | Type | Notes |
|---|---|---|
| customer | ObjectId → User | required |
| service | ObjectId → Service | required |
| slot | ObjectId → Slot | required |
| serviceName | String | snapshot at booking |
| servicePrice | Number | snapshot at booking |
| startAt / endAt | Date | copied from slot (UTC) |
| status | String | `booked` \| `completed` \| `cancelled` |
| cancelledBy | String | `customer` \| `admin` (optional) |
| cancelledAt / completedAt | Date | optional |

**Double-booking index (critical):**
```
{ slot: 1 }  unique: true,
partialFilterExpression: { status: { $in: ["booked", "completed"] } }
```
Requires MongoDB 6.0+ (Atlas free tier qualifies). Other indexes: `{ customer: 1, startAt: -1 }`,
`{ startAt: 1, status: 1 }`. In development, call `Model.syncIndexes()` once at startup so the index is
guaranteed to exist; verify it in Atlas.

---

## 5. API conventions

- Base path `/api`. Admin routes under `/api/admin/*`.
- JSON in, JSON out. Resource names are plural nouns (`/services`, `/appointments`).
- Actions that change state use `PATCH` on a sub-resource: `/appointments/:id/cancel`.
- IDs are MongoDB ObjectIds, validated with Zod (`/^[a-f\d]{24}$/i`).
- Dates sent by the client: `YYYY-MM-DD` (IST calendar date); times: `HH:mm` (IST).
- Dates returned by the server: ISO 8601 UTC strings (`2026-12-24T04:30:00.000Z`).
- Money: integer rupees (`price: 900`), never floats or strings.

**Success**
```json
{ "success": true, "data": { } }
```
**Error**
```json
{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email" }] }
```

| Code | Meaning |
|---|---|
| 200 / 201 | OK / Created |
| 400 | Zod validation error |
| 401 | Not logged in / bad credentials / expired token |
| 403 | Logged in but not allowed |
| 404 | Not found (also used for "not yours" to avoid leaking existence) |
| 409 | Conflict (duplicate email, slot already booked, duplicate slot/service) |
| 422 | Business rule broken (past slot, disabled slot, inactive service) |
| 429 | Too many requests |
| 502 / 503 | AI provider error / timeout |
| 500 | Unexpected error (generic message only) |

Full endpoint list: [docs/PROJECT_PLAN.md §6](docs/PROJECT_PLAN.md#6-rest-api-endpoints), plus
`POST /api/auth/logout` (clears the cookie).

---

## 6. Authentication flow (JWT in HTTP-only cookie)

### 6.1 Register / Login
```
Frontend                         Backend
POST /api/auth/login  ───────►   Zod validate { email, password }
                                 find user (+passwordHash) → bcrypt.compare
                                 signToken({ sub: user.id, role: user.role }, 7d)
                       ◄───────  Set-Cookie: be_token=<jwt>; HttpOnly; Secure*; SameSite=Lax; Path=/; Max-Age=7d
                                 body: { success, data: { user } }   ← no token in body
AuthContext.setUser(user)
```
`*Secure` is on in production (HTTPS) and off on `http://localhost`.

Register is identical but first creates a user with `role: "customer"` hard-coded and a bcrypt hash
(10 salt rounds), then logs them in.

### 6.2 Every request
```
Browser sends cookie automatically (same origin via proxy, withCredentials: true)
requireAuth:
  read req.cookies.be_token → missing? 401
  verifyToken → invalid/expired? 401
  User.findById(payload.sub) → missing? 401      (role is taken from DB, not trusted from token)
  req.user = { id, role, name, email }
requireRole("admin"): req.user.role !== "admin" → 403
```

### 6.3 Page refresh
`AuthContext` calls `GET /api/auth/me` on startup. While waiting, `loading = true` and route guards show
a spinner instead of redirecting.

### 6.4 Logout
`POST /api/auth/logout` → server clears the cookie (same name/options, expired). Frontend clears user.

### 6.5 CSRF protection
- `SameSite=Lax` blocks the cookie on cross-site POST/PATCH/DELETE.
- `checkOrigin` middleware: for non-GET requests, the `Origin` header must equal `FRONTEND_URL`, else 403.
- All state-changing endpoints require `Content-Type: application/json`.
- GET requests never change data.

---

## 7. AI integration

```
AdvisorPage ── POST /api/ai/recommendations { message, budget }
                  │
                  ▼
requireAuth → requireRole("customer") → rateLimit (10/hour/user) → validate(aiRequestSchema)
                  │
aiController → aiAdvisor.getRecommendations({ message, budget })
                  │ 1. Service.find({ isActive: true }) → compact catalogue [{ id, name, category, description, price }]
                  │    (empty → return empty result, no AI call)
                  │ 2. Build instructions + catalogue JSON + customer text (clearly delimited)
                  │ 3. openai.responses.parse(...) with Zod-based structured output,
                  │    model = OPENAI_MODEL, timeout 20s, maxRetries 1
                  │ 4. Validate output (below)
                  ▼
Response { recommendations: [{ serviceId, name, category, price, reason }], totalPrice, budget, summary }
```

**AI output schema** (Zod): `{ recommendations: [{ serviceId: string, reason: string ≤ 300 }] (max 3), summary: string ≤ 600 }`.
The AI never returns prices.

**Validation steps (in `aiAdvisor.js`, unit-tested):**
1. Zod-parse; failure → 502.
2. Keep only IDs present in the active catalogue loaded in step 1.
3. Remove duplicates; keep first 3.
4. Attach name, category, price **from the database**.
5. Add items in order; drop any that would make the total exceed the budget.
6. Note dropped items in the summary. Empty list is a valid result.

The OpenAI client is created once in `aiAdvisor.js` from `config.openaiApiKey`. Customer name, email
and phone are **never** sent to OpenAI. The AI has no access to booking functions.

---

## 8. Time handling

- `SALON_TIMEZONE = "Asia/Kolkata"`, offset fixed at +05:30 (no DST).
- `utils/time.js` exports: `istToUtc(dateKey, "HH:mm")`, `utcToDateKey(date)`, `todayDateKeyIST()`,
  `istDayRangeUtc(dateKey)` (start/end of that IST day in UTC), `isOnHalfHour(date)`.
- Never use `new Date().getHours()`/`setHours()` on the server — Render runs in UTC.
- Frontend formats with `Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ... })`.

---

## 9. Deployment architecture

| Part | Host | Settings |
|---|---|---|
| Frontend | Vercel (free Hobby) | Root `frontend/`, build `npm run build`, output `dist`, `vercel.json` rewrites `/api/:path*` → Render URL and everything else → `/index.html` |
| Backend | Render Web Service (free) | Root `backend/`, build `npm ci`, start `npm start`, health check `/api/health`, env vars set in dashboard |
| Database | MongoDB Atlas (free M0) | Separate `bookease_dev` and `bookease_prod` databases; DB user with least privilege |

Backend production settings:
- `app.set("trust proxy", 1)` (behind Render's proxy).
- `NODE_ENV=production` → cookies `Secure`, generic error messages, no stack traces.
- `FRONTEND_URL` = the Vercel URL (used by CORS and `checkOrigin`).
- Render free tier sleeps when idle; the first request can take 30–60 s — frontend shows a friendly
  loading message.

Deployment is always done **manually by the user**. The AI assistant only prepares config files and
instructions and never creates paid resources.

### 9.1 Environment variables

**backend/.env.example** (current)
```
PORT=5000
MONGODB_URI=
JWT_SECRET=
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
OPENAI_API_KEY=
OPENAI_MODEL=
```
Loaded with `dotenv` and checked by `config/env.js` (Zod). Only `MONGODB_URI` and `FRONTEND_URL` are
required at startup; `JWT_SECRET` and `OPENAI_*` become required in their phases.
Added in later phases (empty in `.env.example`): `JWT_EXPIRES_IN=7d` (Phase 4) and
`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (Phase 4, admin seed script).

**frontend/.env.example**
```
# Leave empty to use the default "/api" (proxied by Vite in dev and Vercel in production)
VITE_API_BASE_URL=
```
Anything prefixed `VITE_` is public (bundled into the browser) — never put secrets there.
