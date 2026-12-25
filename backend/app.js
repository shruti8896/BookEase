import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import apiRoutes from './routes/index.js'
import healthRoutes from './routes/healthRoutes.js'
import { apiLimiter } from './middleware/rateLimiter.js'
import { checkOrigin } from './middleware/checkOrigin.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

// Builds the Express app (without starting it). server.js starts it.
export const app = express()

// Proxies in front of the API (Render = 1; Vercel's /api rewrite in front of Render may add another).
// Express skips that many proxy hops to find the visitor's real IP, which the rate limits rely on.
// Too low → every visitor shares the proxy's IP (one person's failed logins block everyone).
// Too high → visitors could fake their IP. Check it after deploying (IMPLEMENTATION_PLAN Phase 16).
const trustProxyHops = env.TRUST_PROXY_HOPS ?? (env.isProduction ? 1 : 0)
if (trustProxyHops > 0) {
  app.set('trust proxy', trustProxyHops)
}

// --- Global middleware (order matters) ---
app.use(helmet()) // secure HTTP headers (also hides "X-Powered-By: Express")
app.use(
  cors({
    origin: env.FRONTEND_URL, // only this exact frontend origin may call the API from a browser
    credentials: true, // allow the auth cookie to be sent
  }),
)
app.use(express.json({ limit: '10kb' })) // parse JSON bodies; reject anything larger than 10 KB
app.use(cookieParser()) // makes cookies available as req.cookies

// --- Routes ---
// Health check first, WITHOUT the rate limit: Render calls it regularly, and a 429 there would make
// Render think the service is broken. It only reads status, so it needs no limit or CSRF check.
app.use('/api/health', healthRoutes)

// checkOrigin blocks data-changing requests from other websites (CSRF), see the file.
app.use('/api', apiLimiter, checkOrigin, apiRoutes)

// --- Errors (must be last) ---
app.use(notFound)
app.use(errorHandler)
