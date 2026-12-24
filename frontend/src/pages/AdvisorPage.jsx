import { useEffect, useRef, useState } from 'react'
import { CircleCheck, Sparkles, WandSparkles } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader.jsx'
import Container from '../components/ui/Container.jsx'
import Card from '../components/ui/Card.jsx'
import Textarea from '../components/ui/Textarea.jsx'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import Badge from '../components/ui/Badge.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ExampleRequests from '../components/advisor/ExampleRequests.jsx'
import RecommendationResults from '../components/advisor/RecommendationResults.jsx'
import { hasNoErrors } from '../utils/validation.js'
import { getPreviewRecommendations } from '../mocks/mockAdvisor.js'

// Same limits the backend will enforce (SECURITY.md §9).
const MESSAGE_MIN = 10
const MESSAGE_MAX = 500
const BUDGET_MIN = 100
const BUDGET_MAX = 100000

const FEATURES = [
  'Up to three services from our real menu',
  'Combined price within your budget',
  'Nothing is booked automatically',
]

function validateAdvisorForm({ message, budget }) {
  const errors = {}
  const trimmed = message.trim()
  const budgetNumber = Number(budget)

  if (trimmed.length < MESSAGE_MIN)
    errors.message = `Please describe what you need in at least ${MESSAGE_MIN} characters.`
  else if (trimmed.length > MESSAGE_MAX)
    errors.message = `Please keep it under ${MESSAGE_MAX} characters.`

  if (budget === '') errors.budget = 'Please enter your total budget.'
  else if (!Number.isInteger(budgetNumber)) errors.budget = 'Please enter a whole number of rupees.'
  else if (budgetNumber < BUDGET_MIN || budgetNumber > BUDGET_MAX)
    errors.budget = `Budget must be between ₹${BUDGET_MIN} and ₹${BUDGET_MAX.toLocaleString('en-IN')}.`

  return errors
}

function AdvisorPage() {
  const [message, setMessage] = useState('')
  const [budget, setBudget] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [result, setResult] = useState(null)
  const resultsHeadingRef = useRef(null)

  // Move keyboard/screen-reader focus to the results when they appear.
  useEffect(() => {
    if (status === 'ready') resultsHeadingRef.current?.focus()
  }, [status])

  function handleExampleSelect(example) {
    setMessage(example.message)
    setBudget(String(example.budget))
    setErrors({})
  }

  function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateAdvisorForm({ message, budget })
    setErrors(newErrors)
    if (hasNoErrors(newErrors)) requestRecommendations()
  }

  async function requestRecommendations() {
    setStatus('loading')
    try {
      const response = await getPreviewRecommendations({
        message: message.trim(),
        budget: Number(budget),
      })
      setResult(response)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }

  return (
    <>
      <title>AI Beauty Advisor — BookEase</title>
      <PageHeader
        eyebrow="AI Beauty Advisor"
        title="Find your perfect service"
        description="Tell us about the occasion, what you would like and your total budget. We’ll suggest services from our menu that fit — you decide what to book."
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-900">Describe what you need</h2>
            <Badge tone="warning">Preview — not real AI yet</Badge>
          </div>

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <Textarea
              id="requirements"
              label="Your requirements"
              required
              maxLength={MESSAGE_MAX}
              placeholder="E.g. I have a family wedding next week. My skin looks dull and I'd like my hair styled."
              hint={`${message.length}/${MESSAGE_MAX} characters`}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value)
                setErrors((current) => ({ ...current, message: '' }))
              }}
              error={errors.message}
            />
            <Input
              id="budget"
              type="number"
              label="Total budget (₹)"
              inputMode="numeric"
              min={BUDGET_MIN}
              max={BUDGET_MAX}
              step="50"
              placeholder="2500"
              hint="The combined price of all suggestions will stay within this amount."
              required
              value={budget}
              onChange={(event) => {
                setBudget(event.target.value)
                setErrors((current) => ({ ...current, budget: '' }))
              }}
              error={errors.budget}
              className="sm:max-w-xs"
            />

            <ExampleRequests onSelect={handleExampleSelect} />

            <Button type="submit" size="lg" className="w-full sm:w-auto" loading={status === 'loading'}>
              {status !== 'loading' && <WandSparkles className="size-5" aria-hidden="true" />}
              {status === 'loading' ? 'Finding services…' : 'Find my perfect service'}
            </Button>
          </form>
        </Card>

        <div aria-live="polite">
          {status === 'idle' && (
            <EmptyState
              icon={Sparkles}
              title="Your recommendations will appear here"
              description="Describe your needs and budget above, or start with one of the examples."
            />
          )}
          {status === 'loading' && <LoadingState message="Finding services that suit you…" />}
          {status === 'error' && (
            <ErrorMessage
              message="We couldn’t get recommendations right now. Please try again."
              onRetry={requestRecommendations}
            />
          )}
        </div>
        {status === 'ready' && result && (
          <RecommendationResults result={result} headingRef={resultsHeadingRef} />
        )}
      </Container>
    </>
  )
}

export default AdvisorPage
