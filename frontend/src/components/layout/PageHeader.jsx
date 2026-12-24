import Container from '../ui/Container.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'

// Soft gradient band with the page's <h1>, matching the Services page header.
function PageHeader({ eyebrow, title, description, children }) {
  return (
    <div className="bg-linear-to-b from-brand-50 to-stone-50">
      <Container className="py-12 sm:py-16">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
        {children}
      </Container>
    </div>
  )
}

export default PageHeader
