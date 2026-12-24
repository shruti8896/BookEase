import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { CircleCheck, LogIn, Sparkles } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader.jsx'
import Container from '../components/ui/Container.jsx'
import Card from '../components/ui/Card.jsx'
import Alert from '../components/ui/Alert.jsx'
import Button from '../components/ui/Button.jsx'
import ButtonLink from '../components/ui/ButtonLink.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import AdvisorForm from '../components/advisor/AdvisorForm.jsx'
import { validateAdvisorForm } from '../components/advisor/advisorValidation.js'
import RecommendationResults from '../components/advisor/RecommendationResults.jsx'
import { describeAdvisorError } from '../components/advisor/advisorErrors.js'
import { recommendServices } from '../api/aiApi.js'
import { useAuth } from '../hooks/useAuth.js'
import { hasNoErrors } from '../utils/validation.js'

const FEATURES = [
  'Up to three services from our real menu',
  'Combined price within your budget',
  'Nothing is booked automatically',
]

// The AI Beauty Advisor. The page is public; asking for recommendations needs a customer login.
// OpenAI is only ever called by the backend (POST /api/ai/recommend-services).
function AdvisorPage() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  // After logging in (or coming back from booking) the form and results are restored from the
  // page's history state — nothing is kept in localStorage.
  const saved = location.state ?? {}
  const [values, setValues] = useState(saved.advisorDraft ?? { requirements: '', budget: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(saved.advisorResult ? 'ready' : 'idle') // idle | loading | ready | error
  const [result, setResult] = useState(saved.advisorResult ?? null)
  const [problem, setProblem] = useState(null) // from describeAdvisorError()
  const isSubmitting = useRef(false) // blocks double submits even before React re-renders
  const resultsHeadingRef = useRef(null)

  const isGuest = !user
  const isAdmin = user?.role === 'admin'
  // Where the login page should send the customer back to, with what they typed.
  const loginState = { from: { pathname: '/advisor', search: '', state: { advisorDraft: values } } }

  // Move keyboard/screen-reader focus to the results when new ones arrive.
  useEffect(() => {
    if (status === 'ready') resultsHeadingRef.current?.focus()
  }, [status])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function handleExample(example) {
    setValues({ requirements: example.message, budget: String(example.budget) })
    setErrors({})
  }

  function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateAdvisorForm(values)
    setErrors(newErrors)
    if (!hasNoErrors(newErrors)) return

    if (isGuest) {
      navigate('/login', { state: loginState })
      return
    }
    requestRecommendations()
  }

  async function requestRecommendations() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setStatus('loading')
    setProblem(null)
    const request = { requirements: values.requirements.trim(), budget: Number(values.budget) }

    try {
      const data = await recommendServices(request)
      setResult(data)
      setStatus('ready')
      // Remember the result in this history entry, so "Back" from the booking page shows it again.
      navigate('/advisor', { replace: true, state: { advisorDraft: values, advisorResult: data } })
    } catch (error) {
      const description = describeAdvisorError(error)
      if (description.kind === 'fields') setErrors(description.fieldErrors)
      setProblem(description)
      setStatus('error')
    } finally {
      isSubmitting.current = false
    }
  }

  return (
    <>
      <title>AI Beauty Advisor — BookEase</title>
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-4" aria-hidden="true" />
            AI Beauty Advisor
          </span>
        }
        title="Find your perfect service"
        description="Tell us about the occasion, what you would like and your total budget. Our AI suggests up to three services from our menu that fit — you decide what to book."
      >
        <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-stone-600">
          {FEATURES.map((feature) => (
            <li key={feature} className="inline-flex items-center gap-2">
              <CircleCheck className="size-4 text-brand-600" aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
      </PageHeader>

      <Container className="space-y-12 pb-16 sm:pb-24">
        <Card className="mx-auto max-w-3xl">
          <h2 className="text-lg font-semibold text-stone-900">Describe what you need</h2>
          <AdvisorForm
            values={values}
            errors={errors}
            isLoading={status === 'loading'}
            isGuest={isGuest}
            isAdmin={isAdmin}
            loginState={loginState}
            onChange={handleChange}
            onExample={handleExample}
            onSubmit={handleSubmit}
          />
        </Card>

        <div aria-live="polite">
          {status === 'idle' && (
            <EmptyState
              icon={Sparkles}
              title="Your recommendations will appear here"
              description="Describe your needs and budget above, or start with one of the examples."
            />
          )}
          {status === 'loading' && <LoadingState message="Finding the best services for you…" />}
          {status === 'error' && problem && problem.kind !== 'fields' && (
            <AdvisorProblem problem={problem} loginState={loginState} onRetry={requestRecommendations} />
          )}
        </div>
        {status === 'ready' && result && <RecommendationResults result={result} headingRef={resultsHeadingRef} />}
      </Container>
    </>
  )
}

// The message for a failed request, with the right next step.
function AdvisorProblem({ problem, loginState, onRetry }) {
  const tone = problem.kind === 'wait' ? 'warning' : 'error'
  let action = null
  if (problem.kind === 'login') {
    action = (
      <ButtonLink to="/login" state={loginState} size="sm">
        <LogIn className="size-4" aria-hidden="true" />
        Log in again
      </ButtonLink>
    )
  } else if (problem.kind === 'retry') {
    action = (
      <Button size="sm" variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    )
  } else if (problem.kind === 'unavailable') {
    action = (
      <ButtonLink to="/services" size="sm" variant="secondary">
        Browse all services
      </ButtonLink>
    )
  }

  return (
    <Alert tone={tone} title={problem.title} action={action} className="mx-auto max-w-3xl">
      {problem.message}
    </Alert>
  )
}

export default AdvisorPage
