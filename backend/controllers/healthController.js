import mongoose from 'mongoose'

// GET /api/health — lets Render (and you) check that the API is running.
export function getHealth(req, res) {
  const isDatabaseConnected = mongoose.connection.readyState === 1

  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  })
}
