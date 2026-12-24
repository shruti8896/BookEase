import mongoose from 'mongoose'
import { Service } from '../../models/index.js'
import { ApiError } from '../../utils/ApiError.js'
import { SLOT_MINUTES } from '../../constants.js'

// Admins see everything, including inactive services and timestamps.
function toAdminService(service) {
  return {
    id: String(service._id),
    name: service.name,
    description: service.description,
    price: service.price,
    durationMinutes: service.durationMinutes,
    imageUrl: service.imageUrl,
    isActive: service.isActive,
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  }
}

// "Manicure" and "manicure" count as the same name.
async function nameIsTaken(name, exceptId) {
  const filter = exceptId ? { name, _id: mongoose.trusted({ $ne: exceptId }) } : { name }
  const existing = await Service.findOne(filter).collation({ locale: 'en', strength: 2 }).lean()
  return Boolean(existing)
}

function nameTakenError() {
  return new ApiError(409, 'A service with this name already exists', [
    { field: 'name', message: 'A service with this name already exists' },
  ])
}

// GET /api/admin/services?status=all|active|inactive
export async function listAllServices(req, res) {
  const { status } = req.validated.query
  const filter = status === 'all' ? {} : { isActive: status === 'active' }
  const services = await Service.find(filter).sort({ name: 1 }).lean()
  res.json({ success: true, data: { services: services.map(toAdminService) } })
}

// POST /api/admin/services
export async function createService(req, res) {
  const { name, description, price, imageUrl, isActive } = req.validated.body
  if (await nameIsTaken(name)) throw nameTakenError()

  const service = await Service.create({
    name,
    description,
    price,
    imageUrl,
    isActive,
    durationMinutes: SLOT_MINUTES, // fixed for every service
  })
  res.status(201).json({ success: true, data: { service: toAdminService(service) } })
}

// PATCH /api/admin/services/:id — edit fields or deactivate (isActive: false).
// Existing appointments are NOT affected: they keep their own serviceName and price copies.
export async function updateService(req, res) {
  const { id } = req.validated.params
  const changes = req.validated.body // only the validated fields that were sent

  if (changes.name && (await nameIsTaken(changes.name, id))) throw nameTakenError()

  const service = await Service.findByIdAndUpdate(
    id,
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  ).lean()
  if (!service) throw new ApiError(404, 'Service not found')

  res.json({ success: true, data: { service: toAdminService(service) } })
}
