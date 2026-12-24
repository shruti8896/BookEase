import { Service } from '../models/index.js'
import { ApiError } from '../utils/ApiError.js'

// Only these fields are sent to the public (no internal flags or timestamps).
function toPublicService(service) {
  return {
    id: service._id.toString(),
    name: service.name,
    description: service.description,
    price: service.price,
    durationMinutes: service.durationMinutes,
    imageUrl: service.imageUrl,
  }
}

// GET /api/services — active services, cheapest first.
export async function listServices(req, res) {
  const services = await Service.find({ isActive: true }).sort({ price: 1, name: 1 }).lean()

  res.json({ success: true, data: { services: services.map(toPublicService) } })
}

// GET /api/services/:id — one active service (inactive ones are treated as not found).
export async function getServiceById(req, res) {
  const { id } = req.validated.params
  const service = await Service.findOne({ _id: id, isActive: true }).lean()

  if (!service) {
    throw new ApiError(404, 'Service not found')
  }

  res.json({ success: true, data: { service: toPublicService(service) } })
}
