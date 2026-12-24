import { RotateCcw } from 'lucide-react'
import Alert from './Alert.jsx'
import Button from './Button.jsx'

// Standard error box with an optional "Try again" button.
function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <Alert
      tone="error"
      title={title}
      action={
        onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        )
      }
    >
      {message}
    </Alert>
  )
}

export default ErrorMessage
