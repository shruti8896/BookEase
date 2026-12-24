// Salon details shown on the website.
// IMPORTANT: these are SAMPLE values. Replace them with the salon's real details before launch.

function unsplashUrl(photoId, width = 1200) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=75`
}

export const salonInfo = {
  name: 'BookEase Salon',
  tagline: 'Hair, skin, nails and spa — booked in a few clicks.',
  address: '12 Sample Street, Your City, India',
  phoneDisplay: '+91 00000 00000',
  phoneLink: '+910000000000',
  email: 'hello@bookease.example',
  timezoneLabel: 'IST',
}

// Opening hours in salon time (IST).
export const openingHours = [
  { days: 'Monday – Friday', hours: '10:00 AM – 7:00 PM' },
  { days: 'Saturday', hours: '10:00 AM – 7:00 PM' },
  { days: 'Sunday', hours: 'Closed' },
]

export const siteImages = {
  hero: {
    src: unsplashUrl('1633681926022-84c23e8cb2d6'),
    alt: 'Bright, modern salon interior with styling chairs and round mirrors',
  },
  advisor: {
    src: unsplashUrl('1600948836101-f9ffda59d250', 900),
    alt: 'Elegant salon styling stations with round mirrors',
  },
}
