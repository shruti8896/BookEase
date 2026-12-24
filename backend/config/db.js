import mongoose from 'mongoose'

// Safer query defaults:
// - strictQuery: ignore filter fields that are not in the schema
// - sanitizeFilter: block query-operator injection such as { "$gt": "" } coming from user input
mongoose.set('strictQuery', true)
mongoose.set('sanitizeFilter', true)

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
  await mongoose.connection.close()
}
