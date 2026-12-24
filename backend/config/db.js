import mongoose from 'mongoose'

// Safer query defaults:
// - strictQuery: ignore filter fields that are not in the schema
// - sanitizeFilter: block query-operator injection such as { "$gt": "" } coming from user input.
//   Because of this, operators WE write on purpose must be wrapped in mongoose.trusted(),
//   e.g. Slot.find({ startAt: mongoose.trusted({ $gte: from }) })
// - autoIndex off: indexes are built explicitly by ensureIndexes() (models/index.js) before the
//   server starts, instead of silently in the background.
mongoose.set('strictQuery', true)
mongoose.set('sanitizeFilter', true)
mongoose.set('autoIndex', false)

// Connects to MongoDB. Throws if the connection fails, so server.js can stop the app.
export async function connectDatabase(mongodbUri) {
  const connection = await mongoose.connect(mongodbUri, {
    serverSelectionTimeoutMS: 10000, // give up after 10 s instead of waiting forever
  })

  // Log only the host and database name — never the full URI (it contains the password).
  const { host, name } = connection.connection
  console.log(`✅ MongoDB connected (host: ${host}, database: ${name})`)

  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'))
  mongoose.connection.on('reconnected', () => console.log('✅ MongoDB reconnected'))
  mongoose.connection.on('error', (error) => console.error('MongoDB error:', error.message))

  return connection
}

export async function disconnectDatabase() {
  // We are closing on purpose, so the "disconnected" warning is not needed.
  mongoose.connection.removeAllListeners('disconnected')
  await mongoose.connection.close()
}
