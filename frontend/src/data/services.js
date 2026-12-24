// Sample (mock) services used until the backend is connected.
// Prices are whole rupees. Every service uses one fixed 30-minute slot.
// Images are free-to-use placeholder photos from Unsplash (https://unsplash.com/license).

export const SLOT_MINUTES = 30

function unsplashUrl(photoId, width = 800) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=75`
}

export const services = [
  {
    id: 'svc-haircut-styling',
    name: 'Haircut & Blow-Dry',
    category: 'Hair',
    description:
      'A precise cut tailored to your face shape, finished with a smooth, bouncy blow-dry.',
    price: 600,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1562322140-8baeececf3df'),
    imageAlt: 'Stylist blow-drying a client’s hair in a bright salon',
    isPopular: true,
  },
  {
    id: 'svc-hair-spa',
    name: 'Nourishing Hair Spa',
    category: 'Hair',
    description:
      'A deep-conditioning treatment with a relaxing scalp massage to tame frizz and add shine.',
    price: 1200,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1522337360788-8b13dee7a37e'),
    imageAlt: 'Woman with long, glossy wavy hair seen from behind',
    isPopular: true,
  },
  {
    id: 'svc-classic-facial',
    name: 'Classic Glow Facial',
    category: 'Skin',
    description:
      'Cleansing, gentle exfoliation and a hydrating mask for fresh, radiant-looking skin.',
    price: 900,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1570172619644-dfd03ed5d881'),
    imageAlt: 'Client relaxing while a face mask is applied with a brush',
    isPopular: true,
  },
  {
    id: 'svc-gel-manicure',
    name: 'Gel Manicure',
    category: 'Nails',
    description:
      'Nail shaping, cuticle care and a long-lasting gel polish in the shade of your choice.',
    price: 800,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1604654894610-df63bc536371'),
    imageAlt: 'Hand with glossy black and tortoiseshell gel nails',
    isPopular: false,
  },
  {
    id: 'svc-party-makeup',
    name: 'Party Makeup',
    category: 'Makeup',
    description:
      'An event-ready look with long-wear base, defined eyes and a lip colour to match your outfit.',
    price: 1800,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1487412947147-5cebf100ffc2'),
    imageAlt: 'Makeup artist applying lipstick to a client with winged eyeliner',
    isPopular: false,
  },
  {
    id: 'svc-aroma-massage',
    name: 'Aromatherapy Back Massage',
    category: 'Spa',
    description:
      'A soothing back and shoulder massage with warm aromatic oils to release everyday tension.',
    price: 1500,
    durationMinutes: SLOT_MINUTES,
    image: unsplashUrl('1544161515-4ab6ce6db874'),
    imageAlt: 'Therapist pouring aromatic oil before a back massage',
    isPopular: false,
  },
]

export const popularServices = services.filter((service) => service.isPopular)
