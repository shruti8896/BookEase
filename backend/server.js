// Entry point: connect to MongoDB, build indexes, then start the HTTP server.
import { env } from './config/env.js'
import { connectDatabase, disconnectDatabase } from './config/db.js'
import { ensureIndexes } from './models/index.js'
import { logAiStatus } from './config/openai.js'
import { app } from './app.js'

async function startServer() {
  try {
    await connectDatabase(env.MONGODB_URI)
  } catch (error) {
    // Do not print the connection string — it contains the database password.
    console.error('❌ Could not connect to MongoDB:', error.message)
    console.error('   Check MONGODB_URI in backend/.env and your Atlas Network Access settings.')
    process.exit(1)
  }

  // The double-booking index must exist before any booking request is accepted.
  try {
    await ensureIndexes()
  } catch (error) {
    console.error('❌ Could not create database indexes:', error.message)
    await disconnectDatabase()
    process.exit(1)
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 BookEase API running on http://localhost:${env.PORT} (${env.NODE_ENV})`)
    logAiStatus() // AI is optional: a missing key only disables the AI Advisor
  })

  // Close connections cleanly when the process is stopped (Ctrl+C, or Render restarting).
  async function shutDown(signal) {
    console.log(`\n${signal} received — shutting down…`)
    server.close(async () => {
      await disconnectDatabase()
      process.exit(0)
    })
  }
  process.on('SIGINT', () => shutDown('SIGINT'))
  process.on('SIGTERM', () => shutDown('SIGTERM'))
}

startServer()
