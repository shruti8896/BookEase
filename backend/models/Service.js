import mongoose from 'mongoose'
import { SLOT_MINUTES } from '../constants.js'

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
      unique: true, // no two services with the same name (also lets the seed script find them)
    },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Price must be a whole number of rupees' },
    },
    // MVP rule: every service takes exactly one 30-minute slot.
    durationMinutes: {
      type: Number,
      default: SLOT_MINUTES,
      min: SLOT_MINUTES,
      max: SLOT_MINUTES,
    },
    imageUrl: { type: String, trim: true, default: '' },
    // Services are deactivated, never deleted, so old appointments stay valid.
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

// The public list always filters by isActive.
serviceSchema.index({ isActive: 1, name: 1 })

export const Service = mongoose.model('Service', serviceSchema)
