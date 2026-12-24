import { useState } from 'react'
import { useLocation } from 'react-router'
import { UserPlus } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard.jsx'
import Input from '../components/ui/Input.jsx'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import Button from '../components/ui/Button.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import TextLink from '../components/ui/TextLink.jsx'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hasNoErrors,
  isValidEmail,
  isValidIndianMobile,
} from '../utils/validation.js'
import { useAuth } from '../hooks/useAuth.js'
import { getErrorMessage, getFieldErrors } from '../api/errors.js'

const EMPTY_FORM = { name: '', email: '', phone: '', password: '', confirmPassword: '' }

function validateRegisterForm(values) {
  const errors = {}
  const name = values.name.trim()

  if (name.length < 2) errors.name = 'Please enter your full name (at least 2 characters).'
  else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.'

  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email address.'

  if (!values.phone.trim()) errors.phone = 'Please enter your phone number.'
  else if (!isValidIndianMobile(values.phone))
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.'

  if (values.password.length < PASSWORD_MIN_LENGTH)
    errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  else if (new TextEncoder().encode(values.password).length > PASSWORD_MAX_LENGTH)
    errors.password = `Password is too long (maximum ${PASSWORD_MAX_LENGTH} characters; emoji count as several).`

  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = 'Passwords do not match.'

  return errors
}

function RegisterPage() {
  const { register } = useAuth()
  const location = useLocation()
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return // ignore double clicks

    const newErrors = validateRegisterForm(values)
    setErrors(newErrors)
    setFormError('')
    if (!hasNoErrors(newErrors)) return

    setIsSubmitting(true)
    try {
      // confirmPassword stays in the browser; only these four fields are sent.
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.replace(/\s/g, ''),
        password: values.password,
      })
      // Success: the user is now logged in and the GuestOnly guard redirects them.
    } catch (error) {
      // e.g. 409 "An account with this email already exists" (shown under the email field).
      setErrors(getFieldErrors(error))
      setFormError(getErrorMessage(error, 'We couldn’t create your account. Please try again.'))
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <title>Create account — BookEase</title>
      <AuthCard
        icon={UserPlus}
        title="Create your account"
        description="Register to book appointments and use the AI Beauty Advisor."
        footer={
          <>
            Already have an account?{' '}
            <TextLink to="/login" state={location.state}>
              Log in
            </TextLink>
          </>
        }
      >
        {formError && (
          <div className="mb-6">
            <ErrorMessage title="Registration failed" message={formError} />
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            name="name"
            label="Full name"
            autoComplete="name"
            required
            value={values.name}
            onChange={handleChange}
            error={errors.name}
          />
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
          <Input
            id="phone"
            name="phone"
            type="tel"
            label="Phone number"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            hint="10-digit Indian mobile number."
            required
            value={values.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            autoComplete="new-password"
            hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
            required
            value={values.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
            required
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Register'}
          </Button>
        </form>
      </AuthCard>
    </>
  )
}

export default RegisterPage
