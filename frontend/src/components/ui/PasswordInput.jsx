import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import FormField from './FormField.jsx'
import { getDescribedBy, getFieldClasses } from './fieldStyles.js'

// Password field with a show/hide toggle button.
function PasswordInput({ id, label, required, hint, error, ...rest }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <div className="relative">
        <input
          id={id}
          type={isVisible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={getDescribedBy(id, { hint, error })}
          className={`${getFieldClasses(Boolean(error))} pr-12`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-stone-500 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {isVisible ? (
            <EyeOff className="size-5" aria-hidden="true" />
          ) : (
            <Eye className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </FormField>
  )
}

export default PasswordInput
