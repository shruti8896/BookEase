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
    │   ├── client.js        # the ONLY axios instance + request() that returns body.data
    │   ├── errors.js        # getErrorMessage(), getFieldErrors(), getErrorStatus()
    │   ├── authApi.js
    │   ├── servicesApi.js
    │   ├── slotsApi.js
    │   ├── appointmentsApi.js
    │   ├── adminApi.js
    │   └── aiApi.js
    ├── context/
    │   ├── AuthContext.js   # createContext()
    │   └── AuthProvider.jsx # user, isLoading, login(), register(), logout(), refreshUser()
    ├── hooks/
    │   ├── useAuth.js       # shortcut for useContext(AuthContext)
    │   ├── useServices.js   # loads GET /services with loading/error state
    │   ├── useAdminData.js  # load/reload helper for admin pages (loading, error, data)
    │   └── useLogout.js     # go home first, then log out (navbar + admin header)
    ├── components/
    │   ├── layout/          # Navbar, Footer, PageLayout (public pages)
    │   ├── advisor/         # AdvisorForm, RecommendationResults, RecommendationCard (uses ServiceCard),
    │   │                    # ExampleRequests, advisorValidation.js, advisorErrors.js
    │   ├── admin/           # AdminLayout (sidebar + header), AdminSidebar, StatCard, AppointmentsTable,
    │   │                    # AppointmentActionModal, ServiceFormModal, SlotList, CreateSlotsForm
    │   ├── ui/              # Button, Input, Select, Textarea, Card, Badge, Modal, Spinner, EmptyState, Alert
    │   └── routing/         # RequireAuth (role="customer" | "admin"), GuestOnly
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
    │       ├── AdminDashboardPage.jsx
    │       ├── AdminAppointmentsPage.jsx
    │       ├── AdminServicesPage.jsx
    │       └── AdminSlotsPage.jsx
    └── utils/
        ├── format.js        # formatIST(), formatDateIST(), formatTimeIST(), formatINR()
        ├── authRedirect.js  # homePathFor(user), pathAfterLogin(user, from)
        └── constants.js     # categories, status labels
```

### 2.1 Routes

| Path | Page | Guard |
|---|---|---|
| `/` | HomePage | — |
| `/services` | ServicesPage | — |
| `/login`, `/register` | Login/RegisterPage | GuestOnly |
| `/book?serviceId=` | BookPage | RequireAuth role="customer" |
| `/my-appointments` | MyAppointmentsPage | RequireAuth role="customer" |
| `/advisor` | AdvisorPage | Public page; submitting needs a customer login (guests are sent to `/login` and come back with their text restored; admins see a customer-only notice) |
| `/admin` | AdminDashboardPage | RequireAuth role="admin" (AdminLayout) |
| `/admin/appointments` | AdminAppointmentsPage | RequireAuth role="admin" (AdminLayout) |
| `/admin/services` | AdminServicesPage | RequireAuth role="admin" (AdminLayout) |
| `/admin/slots` | AdminSlotsPage (availability) | RequireAuth role="admin" (AdminLayout) |
| `*` | NotFoundPage | — |

Not logged in → `/login` with `state.from`; after login/register the user returns there (including
`?serviceId=`). After login, admins go to `/admin` (or the admin page they asked for) and customers to
`state.from` or `/book` (`utils/authRedirect.js`). Wrong role → that account's own start page
(customer on `/admin` → `/book`; admin on `/book` → `/admin`). Admin pages use `AdminLayout`, not `PageLayout`.

### 2.2 Data fetching pattern

- Each page fetches its own data in `useEffect` (or an event handler) via the `src/api/*` functions.
- Each page keeps three pieces of state: `data`, `loading`, `error`.
- No caching library. After a mutation (book, cancel, edit), re-fetch the list.

### 2.3 Axios client (`src/api/client.js`)

- `baseURL`: `VITE_API_URL`, or `"/api"` when empty ("/api" is appended to a full URL that lacks it).
- `withCredentials: true` (sends the HTTP-only cookie). Nothing auth-related is stored in
  `localStorage`/`sessionStorage`.
- `request(config)` returns `response.data.data` (the `data` of `{ success, data }`).
- `AuthProvider` adds a response interceptor: a `401` from a non-`/auth/*` request clears the user.
- `src/api/errors.js` turns Axios errors into a message and field errors for the UI.
- Production: keep `VITE_API_URL` empty and proxy `/api` to the backend (Vercel rewrite), so the
  cookie stays first-party. A cross-site backend URL would not receive the SameSite=Lax cookie.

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
│   ├── db.js           # mongoose.connect()
│   └── openai.js       # lazy OpenAI client: getOpenAIConfig() → { client, model } or 503 if not configured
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
│   ├── auth.js         # requireAuth (cookie → JWT → user from DB), requireRole, requireAdmin, requireCustomer
│   ├── validate.js     # validate({ body, query, params }) using Zod
│   ├── checkOrigin.js  # CSRF: non-GET must come from FRONTEND_URL; bodies must be JSON
│   ├── rateLimiter.js  # apiLimiter, loginLimiter, registerLimiter (+ AI later)
│   ├── notFound.js
│   └── errorHandler.js
├── controllers/
│   ├── authController.js
│   ├── serviceController.js
│   ├── slotController.js
│   ├── appointmentController.js
│   ├── admin/                    # adminStats/Service/Appointment/SlotController.js
│   └── aiController.js
├── routes/
│   ├── index.js                  # mounts everything under /api
│   ├── authRoutes.js
│   ├── serviceRoutes.js
│   ├── slotRoutes.js
│   ├── appointmentRoutes.js
│   ├── adminRoutes.js            # all /api/admin/* (requireAuth + requireAdmin once)
│   └── aiRoutes.js
├── services/
│   ├── slotAvailability.js       # findAvailableSlots(dateKey) for GET /api/slots
│   ├── bookingService.js         # bookAppointment(), cancelAppointment(), slot lock + transaction
│   ├── slotService.js            # setSlotActive() — admin slot on/off, same slot lock
│   ├── aiService.js              # AI Advisor: catalogue, OpenAI call, error mapping
│   └── aiRecommendationRules.js  # AI instructions, input building, output validation (pure)
├── utils/
│   ├── ApiError.js               # class ApiError extends Error { statusCode, errors }
│   ├── jwt.js                    # signToken(userId), verifyToken() — HS256 only
│   ├── authCookie.js             # setAuthCookie(), clearAuthCookie(), readAuthCookie()
│   ├── password.js               # hashPassword(), checkPassword() (bcryptjs, 10 rounds)
│   ├── publicUser.js             # toPublicUser() — the only user fields sent to the browser
│   └── time.js                   # IST ↔ UTC helpers
├── scripts/
│   ├── createAdmin.js            # npm run create-admin (ONLY way to create an admin)
│   ├── updateAdmin.js            # npm run update-admin (change the existing admin's details)
│   ├── adminSettings.js          # reads + validates ADMIN_* for both scripts
│   ├── seed.js                   # npm run seed (services + slots)
│   └── seedData.js
└── tests/                        # npm test (node --test); DB tests use MONGODB_TEST_URI
    ├── helpers/testDatabase.js   # MONGODB_TEST_URI safety guard
    ├── booking.concurrency.test.js
    ├── admin.access.test.js      # 401 logged out / 403 customer on every admin endpoint
    ├── openaiConfig.test.js      # AI config: missing vars → 503, key never printed, site loads without AI
    ├── time.test.js              # (planned)
    └── aiAdvisor.test.js         # AI rules: fake IDs, duplicates, >3, over budget, contact details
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

Implemented in `backend/models/` (import them from `models/index.js`). All schemas use
`{ timestamps: true }` (createdAt/updatedAt). All `Date` fields are UTC.

### 4.1 User
| Field | Type | Notes |
|---|---|---|
| name | String | required, trim, 2–60 |
| email | String | required, **unique index**, lowercase, trim |
| phone | String | required, 10-digit Indian mobile (`/^[6-9]\d{9}$/`) |
| passwordHash | String | required, `select: false`; also removed by `toJSON` |
| role | String | `customer` \| `admin`, default `customer` |

### 4.2 Service
| Field | Type | Notes |
|---|---|---|
| name | String | required, trim, 2–80, **unique** (the seed script matches by name) |
| description | String | required, max 500 |
| price | Number | required, **non-negative integer** rupees |
| durationMinutes | Number | fixed at 30 (min = max = `SLOT_MINUTES`) |
| imageUrl | String | placeholder image URL |
| isActive | Boolean | default `true` — services are deactivated, never deleted |

Index: `{ isActive: 1, name: 1 }`.

### 4.3 Slot
| Field | Type | Notes |
|---|---|---|
| startAt | Date | UTC, **unique index** |
| endAt | Date | must be exactly startAt + 30 min |
| isActive | Boolean | default `true` (admin can switch a slot off) |
| lockVersion | Number | +1 by every booking / slot change inside a transaction (see §4.7) |

Index: `{ isActive: 1, startAt: 1 }`. "Available" is computed, never stored:
active + starts in the future + no booked/completed appointment
(`services/slotAvailability.js → findAvailableSlots(dateKey)`).

### 4.4 Appointment
| Field | Type | Notes |
|---|---|---|
| customerId | ObjectId → User | required |
| serviceId | ObjectId → Service | required |
| slotId | ObjectId → Slot | required |
| serviceName | String | snapshot at booking |
| price | Number | snapshot at booking (integer rupees) |
| status | String | `booked` \| `completed` \| `cancelled`, default `booked` |
| cancelledAt | Date | set when cancelled |
| cancelledBy | String | `customer` \| `admin` |
| completedAt | Date | set when the admin completes it |

Allowed status changes (`ALLOWED_STATUS_CHANGES` in `constants.js`): `booked → completed | cancelled`.
`completed` and `cancelled` are final.

**Double-booking index (critical)** — name `unique_active_booking_per_slot`:
```
{ slotId: 1 }  unique: true,
partialFilterExpression: { status: { $in: ["booked", "completed"] } }
```
Other indexes: `{ customerId: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`.

### 4.7 Booking and concurrency (`services/bookingService.js`)
`POST /api/appointments` accepts only `{ serviceId, slotId }`. Customer ID comes from the cookie;
`serviceName` and `price` from the database.
1. Service must exist, be active and be 30 minutes → else **422**.
2. In a **transaction**, `lockSlot()` bumps `lockVersion` on the slot, but only if it is active and
   starts in the future → else **422**. The slot must be exactly 30 minutes → else 422.
3. Insert the appointment in the same transaction. A second active booking for the slot breaks the
   partial unique index → duplicate key 11000 → **409**.

Every operation that changes a slot (`setSlotActive()` now; admin slot edits later) must also call
`lockSlot()` inside `runInTransaction()`. Two transactions writing the same slot document cannot
both commit (MongoDB write conflict → one is retried), so "slot switched off" and "slot booked" can
never both succeed. Transactions need a replica set — Atlas always is one.

Cancel (`PATCH /api/appointments/:id/cancel`): own appointment only (else 404), status must be
`booked` and the slot in the future (else **409**). The update is conditional on `status: "booked"`,
so a simultaneous complete/cancel cannot both apply. Cancelled appointments leave the partial index,
so the slot is immediately bookable again.

### 4.5 Index creation
Mongoose `autoIndex` is **off**. `ensureIndexes()` (`models/index.js`) runs `createIndexes()` for
every model and then verifies the double-booking index exists. `server.js` calls it after connecting
and **before** `app.listen()`; the seed script calls it too. `createIndexes()` never drops indexes or
data.

### 4.8 Admin API (`routes/adminRoutes.js`)
Every route: `requireAuth` (401) + `requireAdmin` (403, role read from the DB), Zod-validated
(`schemas/adminSchemas.js`), `Cache-Control: no-store`.

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/stats` | `totalAppointments`, `todayAppointments` (booked+completed in today's IST slots), `bookedAppointments`, `completedAppointments`, `cancelledAppointments`, `activeServices` |
| GET | `/api/admin/services?status=all\|active\|inactive` | includes inactive services and timestamps |
| POST | `/api/admin/services` | `{ name, description, price, imageUrl?, isActive? }`; duration fixed at 30; name unique (case-insensitive) |
| PATCH | `/api/admin/services/:id` | any of those fields; `isActive:false` deactivates. **No DELETE** — past appointments keep their name/price snapshots |
| GET | `/api/admin/appointments?status=&date=&page=&limit=` | customer limited to `{ id, name, email, phone }`; `canComplete`, `canCancel` |
| PATCH | `/api/admin/appointments/:id/status` | `{ status: "completed" \| "cancelled" }` — complete only after the slot ended; only from `booked`; else 409 |
| GET | `/api/admin/slots?date=` | every slot that day (on/off), `isPast`, and its booking (service + customer name) |
| POST | `/api/admin/slots` | `{ date, startTime, endTime? }` HH:mm on :00/:30 → 30-min slots; future only (422); exact duplicates skipped, all-duplicate → 409; overlap with any existing slot → 409 |
| PATCH | `/api/admin/slots/:id` | `{ isActive }` via `setSlotActive()` (slot lock, see §4.7); booked slot → 409; past slot → 409 |

### 4.6 Query safety
`sanitizeFilter` is on, so operators written in code must be wrapped:
`Slot.find({ startAt: mongoose.trusted({ $gte: from }) })`. Untrusted operator objects from requests
are neutralised (and Zod rejects them earlier anyway).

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
                                 signToken(user.id)  → payload { sub }, 7d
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
  req.user = toPublicUser(user) → { id, name, email, phone, role }
requireRole("admin"): req.user.role !== "admin" → 403
```

### 6.3 Page refresh
`AuthContext` calls `GET /api/auth/me` on startup. While waiting, `loading = true` and route guards show
a spinner instead of redirecting.

### 6.4 Logout
`POST /api/auth/logout` → server clears the cookie (same name/options, expired). Frontend clears user.

### 6.5 CSRF protection
- `SameSite=Lax` blocks the cookie on cross-site POST/PATCH/DELETE.
- `checkOrigin` middleware: for non-GET requests, an `Origin` header that is not exactly
  `FRONTEND_URL`, or `Sec-Fetch-Site: cross-site`, → 403. Requests with no `Origin` (Postman, curl)
  are allowed: they cannot carry a browser visitor's cookie.
- Requests that have a body must be `Content-Type: application/json` (else 415). Logout has no body.
- Login: 10 failed attempts / 15 min / IP. Register: 10 attempts / hour / IP. Auth responses are
  `Cache-Control: no-store`.
- GET requests never change data.

---

## 7. AI integration

```
AdvisorPage ── POST /api/ai/recommend-services { requirements, budget }
                  │
                  ▼
requireAuth → requireCustomer → validate(recommendServicesBodySchema)
  → aiUserLimiter (10/hour per customer) → aiGlobalLimiter (100/hour all customers)
                  │
aiController → aiService.recommendServices({ requirements, budget })
                  │ 1. Service.find({ isActive: true }) → keep services with price ≤ budget
                  │    → catalogue [{ id, name, description, price, durationMinutes }]
                  │    (empty → return empty result, NO OpenAI call)
                  │ 2. Input = ONE JSON object { budgetInr, catalogue, customerRequirements }
                  │    (emails/phone numbers removed from the text); rules in `instructions`
                  │ 3. client.responses.create(...) with zodTextFormat (strict JSON schema),
                  │    model = OPENAI_MODEL, max_output_tokens 2000, store: false,
                  │    timeout 20 s, maxRetries 1
                  │ 4. JSON.parse + Zod (aiResponseSchema), then validateRecommendations()
                  ▼
Response { summary, recommendations: [{ serviceId, name, price, durationMinutes, imageUrl, reason }],
           totalPrice, budget }
```

Files: `routes/aiRoutes.js`, `controllers/aiController.js`, `services/aiService.js` (database +
OpenAI call + error mapping), `services/aiRecommendationRules.js` (instructions, input building,
validation — pure functions, unit-tested in `tests/aiAdvisor.test.js`), `schemas/aiSchemas.js`.

**Request body** (strict): `requirements` 1–500 characters (trimmed), `budget` positive integer ≤ 1,000,000 (₹).

**AI output schema** (Zod): `{ summary: string, recommendations: [{ serviceId, reason }] (max 3) }`.
The AI never returns names or prices.

**Validation steps (`validateRecommendations`, unit-tested):**
1. Not valid JSON / wrong shape / `incomplete` → 502. A model refusal → 200 with an empty list.
2. Keep only IDs in the catalogue from step 1 (made-up, inactive and too-expensive IDs are dropped).
3. Remove duplicates; keep at most 3.
4. Add items in order; drop any that would make the total exceed the budget.
5. Name, price, duration and image come **from the database**.
6. If items were dropped, the summary says so; if all were dropped, the AI summary is replaced.

**Errors:** not configured → 503; OpenAI rejects key / unknown model / out of credit → 503
(the reason is logged for the developer); OpenAI rate limit → 503 "busy"; timeout → 504;
other OpenAI errors → 502. Logs contain status, code and request id — never the key or the
customer's text.

The OpenAI client lives in `config/openai.js`. It is created lazily on the first AI request
(timeout 20 s, 1 retry), so the server starts and the rest of the site works without
`OPENAI_API_KEY`/`OPENAI_MODEL`. `getOpenAIConfig()` returns `{ client, model }` or throws a 503
"AI Advisor is not available" error (missing variable names listed only outside production).
The server prints one startup line saying whether AI is configured (names only, never values). Customer name, email
and phone are **never** sent to OpenAI. The AI has no access to booking functions.

---

## 8. Time handling

- `SALON_TIMEZONE = "Asia/Kolkata"`, offset fixed at +05:30 (no DST).
- `backend/utils/time.js` exports: `istToUtc(dateKey, "HH:mm")`, `utcToDateKeyIST(date)`,
  `todayDateKeyIST()`, `addDaysToDateKey()`, `istDayRangeUtc(dateKey)` (start/end of that IST day in
  UTC), `isValidDateKey()`, `addMinutes()`, `timeToMinutes()`, `minutesToTime()`.
- Salon hours for generated slots: `OPENING_TIME = "10:00"`, `CLOSING_TIME = "18:00"` (`backend/constants.js`).
- Never use `new Date().getHours()`/`setHours()` on the server — Render runs in UTC.
- Frontend formats with `Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ... })`.

---

## 9. Deployment architecture

| Part | Host | Settings |
|---|---|---|
| Frontend | Vercel (free Hobby) | Root `frontend/`, build `npm run build`, output `dist`, `vercel.json` rewrites `/api/:path*` → Render URL and everything else → `/index.html` |
| Backend | Render Web Service (free) | Root `backend/`, Node 24.x (`engines`), build `npm ci --omit=dev`, start `npm start`, `PORT` from Render, health check `/api/health` (not rate-limited), env vars set in dashboard |
| Database | MongoDB Atlas (free M0) | Separate `bookease_dev` and `bookease_prod` databases; DB user with least privilege |

Backend production settings:
- `trust proxy` = `TRUST_PROXY_HOPS` (optional; default 1 in production for Render's proxy, 0 locally). Behind
  Vercel's `/api` rewrite it is probably 2 — confirm with the check in IMPLEMENTATION_PLAN.md Phase 16.
- `NODE_ENV=production` → cookies `Secure`, generic error messages, no stack traces.
- `FRONTEND_URL` = the Vercel URL (used by CORS and `checkOrigin`); reduced to its origin, and must be
  `https://` in production (http://localhost allowed for local testing).
- Frontend: `VITE_API_URL=/api` on Vercel. Axios timeout 70 s: Render free sleeps when idle (~1 min to wake)
  and an AI request can take ~40 s; Vercel's proxy waits up to 120 s. Pages show loading states meanwhile.
- Step-by-step instructions: [DEPLOYMENT.md](DEPLOYMENT.md).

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
Also `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (read only by `npm run create-admin` / `npm run update-admin`) and the
optional `MONGODB_TEST_URI` (separate test database for `npm test`; name must contain `test`) and the optional
`TRUST_PROXY_HOPS` (number of proxies in front of the API, 0–3; empty = default, see the deployment section).
Loaded with `dotenv` and checked by `config/env.js` (Zod). Required at startup: `MONGODB_URI`,
`FRONTEND_URL` and `JWT_SECRET` (at least 32 characters). `OPENAI_API_KEY` and `OPENAI_MODEL` stay optional:
without them only AI requests fail (503, see §7). The token lifetime (7 days) is the constant `JWT_EXPIRES_IN` in `backend/constants.js`.

**frontend/.env.example**
```
# Leave empty to use the default "/api" (proxied by Vite in dev and Vercel in production)
VITE_API_URL=
```
Anything prefixed `VITE_` is public (bundled into the browser) — never put secrets there.
