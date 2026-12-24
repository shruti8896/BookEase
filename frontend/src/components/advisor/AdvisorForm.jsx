import { LogIn, WandSparkles } from 'lucide-react'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import ButtonLink from '../ui/ButtonLink.jsx'
import Input from '../ui/Input.jsx'
import Textarea from '../ui/Textarea.jsx'
import ExampleRequests from './ExampleRequests.jsx'
import { BUDGET_MAX, REQUIREMENTS_MAX } from './advisorValidation.js'

// The request form. Guests see a log-in prompt; admins see that the feature is for customers.
function AdvisorForm({ values, errors, isLoading, isGuest, isAdmin, loginState, onChange, onExample, onSubmit }) {
  return (
    <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
      {isGuest && (
        <Alert
          tone="info"
          title="Log in to get recommendations"
          action={
            <div className="flex flex-wrap gap-2">
              <ButtonLink to="/login" state={loginState} size="sm">
                <LogIn className="size-4" aria-hidden="true" />
                Log in
              </ButtonLink>
              <ButtonLink to="/register" state={loginState} size="sm" variant="secondary">
                Create an account
              </ButtonLink>
            </div>
          }
        >
          The AI Advisor is free for customers. You’ll come straight back here after logging in.
        </Alert>
      )}
      {isAdmin && (
        <Alert tone="warning" title="Customer feature">
          You are logged in as the salon admin. The AI Advisor is available to customer accounts only.
        </Alert>
      )}

      <Textarea
        id="requirements"
        name="requirements"
        label="Your requirements"
        required
        maxLength={REQUIREMENTS_MAX}
        rows={4}
        placeholder="E.g. I have a family wedding next week. My skin looks dull and I'd like my hair styled."
        hint={`${values.requirements.length}/${REQUIREMENTS_MAX} characters · Please don’t include personal contact details.`}
        value={values.requirements}
        onChange={onChange}
        error={errors.requirements}
      />
      <Input
        id="budget"
        name="budget"
        type="number"
        label="Total budget (₹)"
        inputMode="numeric"
        min={1}
        max={BUDGET_MAX}
        step="1"
        placeholder="2500"
        hint="The combined price of all suggestions will stay within this amount."
        required
        value={values.budget}
        onChange={onChange}
        error={errors.budget}
        className="sm:max-w-xs"
      />

      <ExampleRequests onSelect={onExample} />

      <Button type="submit" size="lg" className="w-full sm:w-auto" loading={isLoading} disabled={isAdmin}>
        {!isLoading && <WandSparkles className="size-5" aria-hidden="true" />}
        {isLoading ? 'Finding the best services for you…' : 'Find my perfect service'}
      </Button>
    </form>
  )
}

export default AdvisorForm
