import mongoose from 'mongoose'
import { USER_ROLES } from '../constants.js'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true, // creates a unique index — one account per email
    },
    // Indian mobile. Required for customers; the admin account (created by script) may have none.
    phone: {
      type: String,
      trim: true,
      match: /^[6-9]\d{9}$/,
      required() {
        return this.role === 'customer'
      },
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by normal queries; use .select('+passwordHash') at login
    },
    role: { type: String, enum: USER_ROLES, default: 'customer' },
  },
  { timestamps: true }, // adds createdAt and updatedAt (stored in UTC)
)

// Extra safety: even if passwordHash was selected, never include it when converting to JSON.
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.passwordHash
    delete ret.__v
    return ret
  },
})

export const User = mongoose.model('User', userSchema)
