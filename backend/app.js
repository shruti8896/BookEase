import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import apiRoutes from './routes/index.js'
import { apiLimiter } from './middleware/rateLimiter.js'
import { notFound } from './middleware/notFound.js'
import { errorHandler } from './middleware/errorHandler.js'

// Builds the Express app (without starting it). server.js starts it.
export const app = express()

// On Render the app sits behind a proxy; this makes req.ip and secure cookies work correctly.
if (env.isProduction) {
  app.set('trust proxy', 1)
}

// --- Global middleware (order matters) ---
app.use(helmet()) // secure HTTP headers (also hides "X-Powered-By: Express")
app.use(
  cors({
    origin: env.FRONTEND_URL, // only this exact frontend origin may call the API from a browser
    credentials: true, // allow the auth cookie to be sent (used from the authentication phase)
  }),
)
app.use(express.json({ limit: '10kb' })) // parse JSON bodies; reject anything larger than 10 KB
app.use(cookieParser()) // makes cookies available as req.cookies

// --- Routes ---
app.use('/api', apiLimiter, apiRoutes)

// --- Errors (must be last) ---
app.use(notFound)
app.use(errorHandler)
