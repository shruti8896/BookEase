import FormField from './FormField.jsx'
import { getDescribedBy, getFieldClasses } from './fieldStyles.js'

function Input({ id, label, required, hint, error, className = '', ...rest }) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={getDescribedBy(id, { hint, error })}
        className={`${getFieldClasses(Boolean(error))} ${className}`}
        {...rest}
      />
    </FormField>
  )
}

export default Input
