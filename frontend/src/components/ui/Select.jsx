import FormField from './FormField.jsx'
import { getDescribedBy, getFieldClasses } from './fieldStyles.js'

function Select({ id, label, required, hint, error, className = '', children, ...rest }) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={getDescribedBy(id, { hint, error })}
        className={`${getFieldClasses(Boolean(error))} ${className}`}
        {...rest}
      >
        {children}
      </select>
    </FormField>
  )
}

export default Select
