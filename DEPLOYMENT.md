# DEPLOYMENT.md — Deploying BookEase

This guide deploys BookEase with free plans. **You** create the accounts and press the deploy buttons;
nothing here is automated, and nothing requires a paid plan.

```
Browser ──► https://YOUR-SITE.vercel.app          (Vercel: React build)
               │  /api/*  ── rewrite (proxy) ──►  https://YOUR-API.onrender.com/api/*   (Render: Express)
               │                                        │
               └─ the browser only ever talks to Vercel  ├──► MongoDB Atlas (database)
                  → the login cookie is first-party      └──► OpenAI API (AI Advisor, backend only)
```

Because the browser only talks to the Vercel domain, the HTTP-only login cookie is a normal
first-party cookie (`SameSite=Lax`, `Secure`). No third-party cookies are needed.

**Order:** Atlas → Vercel (to learn your site URL) → Render → paste the Render URL into `vercel.json`
→ seed data and admin → verify.

---

## 0. Before you start

- The code is pushed to GitHub (`main` branch) and `npm run build` passes in `frontend/`.
- Accounts (all free): [MongoDB Atlas](https://www.mongodb.com/atlas), [Render](https://render.com),
  [Vercel](https://vercel.com) (sign in with GitHub), and an OpenAI API key with billing set up
  (only needed for the AI Advisor; the rest of the site works without it).
- Never paste secrets into chats, issues, commits or `.env.example`. You type them only into the
  Atlas/Render dashboards (and, for step 5, temporarily on your own computer).

---

## 1. MongoDB Atlas (database)

1. Create a project, then **Create cluster → M0 (Free)**. Region: AWS **Mumbai (ap-south-1)** is closest
   to the salon and to Render's Singapore region.
2. **Database Access → Add New Database User**: password authentication, a long generated password,
   role **Read and write to any database** (or, stricter, `readWrite` on `bookease_prod` only).
   Use a password with only letters and digits to avoid URL-encoding problems.
3. **Network Access → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)**. Render's free plan
   does not have a fixed outbound IP. (Stricter alternative: add the outbound IP ranges shown in your
   Render service under *Connect → Outbound*.)
4. **Connect → Drivers** → copy the connection string and put the database name **`bookease_prod`**
   after the host, e.g. `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/bookease_prod?retryWrites=true&w=majority`.
   Keep it somewhere safe — this is your production `MONGODB_URI`. Use a different database
   (e.g. `bookease_dev`) for development.

---

## 2. Vercel (frontend) — first deploy

1. Vercel → **Add New… → Project** → import the GitHub repository.
2. Settings:

   | Setting | Value |
   |---|---|
   | Root Directory | `frontend` |
   | Framework Preset | Vite (detected automatically) |
   | Build Command | `npm run build` (default) |
   | Output Directory | `dist` (default) |
   | Node.js version | 24.x (taken from `frontend/package.json` → `engines`) |

3. **Environment Variables** → add for *Production* (and *Preview*):

   | Name | Value |
   |---|---|
   | `VITE_API_URL` | `/api` |

   Never set it to the Render URL — calling Render directly would make the cookie third-party and
   logins would fail in many browsers. `VITE_` values are public (bundled into the browser).
4. **Deploy.** Note your site URL, e.g. `https://bookease.vercel.app` (Project → Domains). Pages load,
   but data will not load yet: `frontend/vercel.json` still points `/api` at a placeholder. That is
   fixed in step 4.

`frontend/vercel.json` already contains, in this order:
- the `/api/:path*` rewrite to the backend (must stay **first**),
- the SPA fallback (every other path → `/index.html`, so refreshing `/book` or `/admin` works;
  real files such as `/assets/*.js` are always served first),
- basic security headers and long caching for the hashed `/assets/*` files.

---

## 3. Render (backend)

1. Render → **New → Web Service** → connect the same GitHub repository.
2. Settings:

   | Setting | Value |
   |---|---|
   | Name | e.g. `bookease-api` (your URL becomes `https://bookease-api.onrender.com`, maybe with a suffix) |
   | Region | Singapore |
   | Branch | `main` |
   | Root Directory | `backend` |
   | Runtime | Node (version 24.x from `backend/package.json` → `engines`) |
   | Build Command | `npm ci --omit=dev` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |
   | Health Check Path (Advanced) | `/api/health` |
   | Auto-Deploy | Yes (redeploys on every push to `main`) |

3. **Environment Variables** (Render → Environment). Type the values yourself:

   | Name | Value | Notes |
   |---|---|---|
   | `NODE_ENV` | `production` | Secure cookies, generic error messages |
   | `MONGODB_URI` | your Atlas string from step 1 | ends with `/bookease_prod?...` |
   | `JWT_SECRET` | a NEW random string (64+ characters) | generate locally: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Different from development. |
   | `FRONTEND_URL` | your Vercel URL from step 2, e.g. `https://bookease.vercel.app` | must be `https://`, exact origin |
   | `OPENAI_API_KEY` | your OpenAI key | optional; without it only the AI Advisor is unavailable |
   | `OPENAI_MODEL` | a model ID that supports Structured Outputs | e.g. the model you tested locally |
   | `TRUST_PROXY_HOPS` | *(leave unset for now)* | set after the check in step 6.8 |

   **Do not set `PORT`** — Render provides it and the server reads it automatically.
   The `ADMIN_*` and `MONGODB_TEST_URI` variables are **not** needed on Render.
4. **Create Web Service.** Watch the log; a good start looks like:
   ```
   ✅ MongoDB connected (host: ..., database: bookease_prod)
   ✅ Database indexes ready (including the double-booking guard)
   🚀 BookEase API running on http://localhost:10000 (production)
   🤖 AI Advisor configured (model: ...)
   ```
   (Render shows `localhost` with its own port inside the container — that is normal.)
5. Open `https://YOUR-API.onrender.com/api/health` → `"status":"ok","database":"connected"`.

---

## 4. Connect Vercel to Render

1. In your code, open `frontend/vercel.json` and replace **only** the placeholder host
   `REPLACE-WITH-YOUR-RENDER-BACKEND.onrender.com` with your Render host:
   ```json
   "destination": "https://bookease-api.onrender.com/api/:path*"
   ```
   Keep `https://`, keep `/api/:path*`, no trailing slash after the host.
2. Commit and push to `main`. Vercel redeploys automatically (Render redeploys too; that is fine).
3. Open `https://YOUR-SITE.vercel.app/api/health` → the same JSON as step 3.5. The proxy works.

If you later add a **custom domain**, set `FRONTEND_URL` on Render to that exact `https://` origin.

---

## 5. Production data: services, slots and the admin account

Render's free plan has no shell, so run the scripts **from your own computer** against the
production database. Both scripts only add data; they never delete anything.

In **PowerShell**, inside `backend/` (the values exist only in this terminal window):

```powershell
cd backend
$env:MONGODB_URI = "PASTE-YOUR-PRODUCTION-ATLAS-STRING"   # overrides backend/.env for this window only

# (Optional) six SAMPLE services + 30-minute slots for the next 7 days.
# Skip this if you will add the salon's real services in the admin panel.
npm run seed

# Admin account (the ONLY way to create an admin). Password: 12–72 characters, unique.
$env:ADMIN_NAME = "Salon Admin"
$env:ADMIN_EMAIL = "admin@your-salon.example"
$env:ADMIN_PASSWORD = "A-LONG-UNIQUE-PASSWORD"
npm run create-admin

# Clean up and close the window
Remove-Item Env:MONGODB_URI, Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

Notes:
- PowerShell keeps a history of typed commands. Afterwards you can delete the lines from
  `(Get-PSReadLineOption).HistorySavePath`, or instead put the values temporarily in `backend/.env`
  and change them back immediately.
- Your local `NODE_ENV` must stay `development` — the seed script refuses to run when
  `NODE_ENV=production`, as a safety guard.
- To change the admin's name/email/password later: set the new `ADMIN_*` values the same way and run
  `npm run update-admin`.
- Slots: the seed only creates 7 days. Add future slots in **Admin → Availability** regularly.

---

## 6. Production verification

Tick each one on the live site:

1. `https://YOUR-API.onrender.com/api/health` and `https://YOUR-SITE.vercel.app/api/health` → `database: connected`.
2. Home and Services pages show the real services and images.
3. Register a customer. DevTools → Application → Cookies → `https://YOUR-SITE.vercel.app`:
   `be_token` is listed with **HttpOnly ✓, Secure ✓, SameSite Lax**, domain = your Vercel domain.
4. Refresh on `/book` and open `/my-appointments` directly → still logged in, no 404.
5. Book a slot → it appears in My Appointments → cancel it.
6. Log in as admin → lands on `/admin`. Dashboard, Appointments, Services and Availability load.
   A customer opening `/admin` is sent to `/book`.
7. AI Advisor (logged in as a customer): one request returns recommendations from your menu.
   (This is a real, paid OpenAI call — one test is enough.)
8. **Rate-limit IP check** (`TRUST_PROXY_HOPS`) — no lockout needed:
   - On your laptop, open DevTools → Network, load `https://YOUR-SITE.vercel.app/api/services`, and
     look at the **`RateLimit`** response header, e.g. `"300-in-15min"; r=297` (`r` = requests left).
     Reload a few times and note `r`.
   - Switch the laptop to a **different network** (e.g. your phone's hotspot) and load it again.
   - If `r` **continues counting down** from the previous value, every visitor shares one IP (Vercel's):
     set `TRUST_PROXY_HOPS=2` on Render, wait for the redeploy, and repeat. On the new network `r`
     should now start again near 299.
   - If it already starts fresh, leave `TRUST_PROXY_HOPS` unset. Never set it higher than needed.
9. View the page source / JS on the live site: it must not contain any key, password or connection
   string (only `/api`). Locally this was checked on the production build.

---

## 7. Troubleshooting

| Symptom | Likely cause → fix |
|---|---|
| Pages load but services show "couldn't load", `/api/health` on Vercel fails | `vercel.json` placeholder not replaced, wrong Render host, or not pushed → fix step 4 and push. |
| Refreshing `/book` or `/admin` gives a Vercel 404 | Vercel Root Directory is not `frontend`, or `vercel.json` is missing from `frontend/`. |
| Every login/booking fails with **403 "Request blocked: unexpected origin"** | `FRONTEND_URL` on Render does not exactly match the address in the browser (typo, `http://`, a preview URL, or a custom domain) → correct it, Render redeploys. |
| Login "works" but you are immediately logged out / no `be_token` cookie | `VITE_API_URL` is set to the Render URL → set it to `/api` and **redeploy** Vercel (VITE_ values are baked in at build time). |
| Render deploy fails with "Invalid environment configuration" | The log lists the variable **names** that are missing or wrong (e.g. `JWT_SECRET` shorter than 32 characters, `FRONTEND_URL` not https). |
| Render log: "Could not connect to MongoDB" | Atlas Network Access missing `0.0.0.0/0`, wrong DB user/password, special characters in the password not URL-encoded, or missing database name in the string. |
| First visit after a while takes ~1 minute | Free Render services sleep after 15 minutes without traffic; the first request wakes it. The site waits up to 70 s. |
| AI Advisor says "not available right now" | Render log explains: "rejected the API key" (`OPENAI_API_KEY`), "check that OPENAI_MODEL exists" (model ID), or "quota/billing limit reached" (OpenAI billing). Missing variables → names shown at startup. |
| Everyone gets "Too many login attempts" | Visitors share one IP → do check 6.8 and set `TRUST_PROXY_HOPS=2`. |
| Admin login lands on `/book` | You logged in with a customer account. Create the admin (step 5) or fix it with `npm run update-admin`. |
| Building locally in **Git Bash** with `VITE_API_URL=/api` produces a broken API URL | Git Bash rewrites `/api` into a Windows path. Leave `VITE_API_URL` empty locally (same result) or build in PowerShell. Vercel is not affected. |
| Vercel **Preview** deployments cannot log in or book (403) | Expected: their URLs differ from `FRONTEND_URL`, so the CSRF check blocks them. Test on the production URL. |

---

## 8. Known limitations of this free setup

- **Cold starts:** Render Free sleeps after 15 minutes idle; waking takes about a minute.
- **Rate limits are kept in memory:** they reset when Render restarts or sleeps, and they only work
  with **one** instance (the free plan has one).
- **`TRUST_PROXY_HOPS`** must be confirmed on the live site (check 6.8). With `2`, someone calling the
  Render URL directly (bypassing Vercel) could fake their IP for rate limiting; passwords are still
  bcrypt-hashed, so use a strong admin password.
- **Only the production Vercel URL works** for logged-in actions (preview URLs are blocked by design).
- **Atlas M0** is a shared free cluster with limited storage and no backups; `0.0.0.0/0` access relies
  on a strong database password.
- **Logout does not revoke tokens:** a copied login cookie stays valid for up to 7 days (code review M5).
- Not yet handled (from the code review, awaiting decision): no limit on bookings per customer (M3);
  the dashboard "Ready to complete" list only looks at the newest 100 booked appointments (M2).
- This setup was rehearsed **locally** (production mode, a Vercel-like proxy using `vercel.json`, an
  in-memory database and a fake OpenAI server). Real Vercel, Render, Atlas and OpenAI have not been
  tested — use section 6 after deploying.
