// Shared safety rules for tests that need MongoDB.
// They run ONLY against MONGODB_TEST_URI (backend/.env): a separate database whose name contains
// "test" and that is not the main MONGODB_URI. Otherwise the tests are skipped.
import { env } from '../../config/env.js' // also loads backend/.env

export const TEST_URI = process.env.MONGODB_TEST_URI?.trim()

function databaseName(uri) {
  return new URL(uri).pathname.replace('/', '')
}

// A reason string means "skip"; false means "run". Pass it as { skip: TEST_DB_SKIP }.
function skipReason() {
  if (!TEST_URI) return 'MONGODB_TEST_URI is not set in backend/.env'
  if (TEST_URI === env.MONGODB_URI) return 'MONGODB_TEST_URI must not be the main MONGODB_URI'
  if (!databaseName(TEST_URI).includes('test')) return 'the MONGODB_TEST_URI database name must contain "test"'
  return false
}
export const TEST_DB_SKIP = skipReason()
