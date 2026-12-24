// TEMPORARY (mock data): pretends to wait for a server so loading states can be seen.
export function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}
