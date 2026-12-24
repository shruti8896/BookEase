import { useState } from 'react'
import { useLocation } from 'react-router'
import { LogIn } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard.jsx'
import Input from '../components/ui/Input.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import Button from '../components/ui/Button.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import TextLink from '../components/ui/TextLink.jsx'
import { hasNoErrors, isValidEmail } from '../utils/validation.js'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage, getFieldErrors } from '../api/errors.js'

const EMPTY_FORM = { email: '', password: '' }

function validateLoginForm(values) {
  const errors = {}

  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.'

  if (!values.password) errors.password = 'Please enter your password.'

  return errors
}

function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' })) // clear the error while typing
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return // ignore double clicks

    const newErrors = validateLoginForm(values)
    setErrors(newErrors)
    setFormError('')
    if (!hasNoErrors(newErrors)) return

    setIsSubmitting(true)
    try {
      await login({ email: values.email.trim(), password: values.password })
      // Success: the GuestOnly route guard sends the user back to where they came from.
    } catch (error) {
      // 401 "Invalid email or password", 429 too many attempts, or network problems.
      setErrors(getFieldErrors(error))
      setFormError(getErrorMessage(error, 'We couldn’t log you in. Please try again.'))
      setValues((current) => ({ ...current, password: '' }))
      setIsSubmitting(false)
    }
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
            New to BookEase?{' '}
            {/* Keep "where to go after login" when switching to the register page */}
            <TextLink to="/register" state={location.state}>
              Create an account
            </TextLink>
          </>
        }
      >
        {formError && (
          <div className="mb-6">
            <ErrorMessage title="Login failed" message={formError} />
          </div>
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
