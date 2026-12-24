import { useState } from 'react'
import { LogIn } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard.jsx'
import Input from '../components/ui/Input.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'
import TextLink from '../components/ui/TextLink.jsx'
import { hasNoErrors, isValidEmail } from '../utils/validation.js'
import { mockLogin } from '../mocks/mockAuth.js'

const EMPTY_FORM = { email: '', password: '' }

function validateLoginForm(values) {
  const errors = {}

  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.'

  if (!values.password) errors.password = 'Please enter your password.'

  return errors
}

function LoginPage() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPreviewDone, setIsPreviewDone] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' })) // clear the error while typing
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateLoginForm(values)
    setErrors(newErrors)
    if (!hasNoErrors(newErrors)) return

    setIsSubmitting(true)
    await mockLogin(values)
    setIsSubmitting(false)
    setIsPreviewDone(true)
  }

  return (
    <>
      <title>Log in — BookEase</title>
      <AuthCard
        icon={LogIn}
        title="Welcome back"
        description="Log in to book and manage your appointments."
        footer={
          <>
            New to BookEase? <TextLink to="/register">Create an account</TextLink>
          </>
        }
      >
        {isPreviewDone && (
          <Alert tone="info" title="Preview only" className="mb-6">
            Your details look good, but login isn’t connected yet. Nothing was sent or saved.
          </Alert>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email"
            autoComplete="email"
            required
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            autoComplete="current-password"
            required
            value={values.password}
            onChange={handleChange}
            error={errors.password}
          />
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </Button>
        </form>
      </AuthCard>
    </>
  )
}

export default LoginPage
