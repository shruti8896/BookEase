import FormField from './FormField.jsx'
import { getDescribedBy, getFieldClasses } from './fieldStyles.js'

function Textarea({ id, label, required, hint, error, className = '', rows = 5, ...rest }) {
  return (
    <FormField id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={getDescribedBy(id, { hint, error })}
        className={`${getFieldClasses(Boolean(error))} resize-y ${className}`}
        {...rest}
      />
    </FormField>
  )
}

export default Textarea
