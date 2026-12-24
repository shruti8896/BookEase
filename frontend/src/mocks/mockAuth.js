// TEMPORARY (mock data): pretends to call the auth API. Nothing is sent or saved.
// Real login/registration with HTTP-only cookies is built in Phases 4–5.

import { wait } from './wait.js'

export async function mockLogin() {
  await wait(800)
  return { isPreview: true }
}

export async function mockRegister() {
  await wait(900)
  return { isPreview: true }
}
