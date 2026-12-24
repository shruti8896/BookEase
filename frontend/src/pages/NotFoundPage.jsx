import { SearchX } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'

function NotFoundPage() {
  return (
    <>
      <title>Page not found — BookEase</title>
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-stone-100">
            <SearchX className="size-8 text-stone-500" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-display text-3xl font-semibold text-stone-900">
            Page not found
          </h1>
          <p className="mt-4 leading-relaxed text-stone-600">
            Sorry, we couldn’t find the page you were looking for.
          </p>
          <div className="mt-8">
            <ButtonLink to="/">Back to home</ButtonLink>
          </div>
        </div>
      </Container>
    </>
  )
}

export default NotFoundPage
