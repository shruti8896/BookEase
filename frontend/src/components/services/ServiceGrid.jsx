import ServiceCard from './ServiceCard.jsx'

// Responsive grid of service cards.
function ServiceGrid({ services, headingLevel }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <li key={service.id} className="flex">
          <ServiceCard service={service} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}

export default ServiceGrid
