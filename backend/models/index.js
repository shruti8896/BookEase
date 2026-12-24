// One place to import every model from, and to build their indexes.
import { User } from './User.js'
import { Service } from './Service.js'
import { Slot } from './Slot.js'
import { Appointment } from './Appointment.js'

export { User, Service, Slot, Appointment }

const ALL_MODELS = [User, Service, Slot, Appointment]

// Creates any missing indexes, then checks the double-booking index really exists.
// server.js calls this BEFORE it starts accepting requests.
// (createIndexes only adds indexes; it never drops existing ones or touches data.)
export async function ensureIndexes() {
  for (const model of ALL_MODELS) {
    await model.createIndexes()
  }

  const appointmentIndexes = await Appointment.collection.indexes()
  const bookingGuard = appointmentIndexes.find(
    (index) => index.name === 'unique_active_booking_per_slot',
  )
  if (!bookingGuard?.unique || !bookingGuard.partialFilterExpression) {
    throw new Error('Double-booking index on appointments.slotId is missing or incorrect')
  }

  console.log('✅ Database indexes ready (including the double-booking guard)')
}
