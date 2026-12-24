// Sample data for the development seed script (scripts/seed.js).
// Prices are whole rupees. Every service uses one 30-minute slot.
// Images are free-to-use placeholder photos from Unsplash (https://unsplash.com/license).

function unsplashUrl(photoId) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=800&q=75`
}

export const SEED_SERVICES = [
  {
    name: 'Classic Haircut',
    description:
      'A precise haircut tailored to your face shape and style, finished with a neat blow-dry.',
    price: 499,
    imageUrl: unsplashUrl('1562322140-8baeececf3df'),
  },
  {
    name: 'Hair Wash and Styling',
    description:
      'A relaxing shampoo and conditioning wash followed by smooth, bouncy styling for any occasion.',
    price: 799,
    imageUrl: unsplashUrl('1522337360788-8b13dee7a37e'),
  },
  {
    name: 'Refreshing Facial',
    description:
      'Gentle cleansing, exfoliation and a hydrating mask to leave your skin feeling fresh and soft.',
    price: 599,
    imageUrl: unsplashUrl('1616394584738-fc6e612e71b9'),
  },
  {
    name: 'Manicure',
    description:
      'Nail shaping, cuticle care, a soothing hand massage and a polish colour of your choice.',
    price: 399,
    imageUrl: unsplashUrl('1632345031435-8727f6897d53'),
  },
  {
    name: 'Pedicure',
    description:
      'A warm foot soak, nail shaping, gentle scrub and polish to leave your feet looking neat and cared for.',
    price: 499,
    imageUrl: unsplashUrl('1519014816548-bf5fe059798b'),
  },
  {
    name: 'Relaxing Head Massage',
    description:
      'A calming scalp, neck and shoulder massage to release tension and help you unwind.',
    price: 349,
    imageUrl: unsplashUrl('1600334089648-b0d9d3028eb2'),
  },
]

// How many days of slots to create, starting today (IST).
export const SEED_SLOT_DAYS = 7
