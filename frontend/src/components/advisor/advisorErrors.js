import { getErrorMessage, getErrorStatus, getFieldErrors } from '../../api/errors.js'

// Turns a failed AI request into what the page shows.
// kind: 'fields' (show under inputs) | 'login' (log in again) | 'wait' (rate limit)
//       | 'unavailable' (AI not configured / down) | 'retry' (try again)
export function describeAdvisorError(error) {
  const status = getErrorStatus(error)

  if (status === 400) {
    return { kind: 'fields', fieldErrors: getFieldErrors(error), message: 'Please check the highlighted fields.' }
  }
  if (status === 401) {
    return {
      kind: 'login',
      title: 'Your login has expired',
      message: 'Please log in again. We’ll keep what you typed.',
    }
  }
  if (status === 403) {
    return {
      kind: 'unavailable',
      title: 'Not available for this account',
      message: 'The AI Beauty Advisor is for customer accounts.',
    }
  }
  if (status === 429) {
    return { kind: 'wait', title: 'Please wait a little', message: getErrorMessage(error) }
  }
  if (status === 503) {
    return {
      kind: 'unavailable',
      title: 'The AI Advisor is unavailable right now',
      message: getErrorMessage(error), // "busy, try again in a minute" or "not available right now"
    }
  }
  // 502 / 504 / no answer: usually temporary.
  return {
    kind: 'retry',
    title: 'We couldn’t get recommendations',
    message: getErrorMessage(error, 'Something went wrong. Please try again.'),
  }
}
