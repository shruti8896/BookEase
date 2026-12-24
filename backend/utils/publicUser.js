// The ONLY user fields the API ever sends to the browser.
// Never send the Mongoose document itself (it could include passwordHash).
export function toPublicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
  }
}
