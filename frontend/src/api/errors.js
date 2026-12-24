// Turns an Axios error into text the UI can show.
// Backend errors look like { success: false, message, errors: [{ field, message }] }.

export function getErrorStatus(error) {
  return error?.response?.status ?? null
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    // No answer at all: server down, no internet, or timeout.
    return 'We couldn’t reach the server. Please check your connection and try again.'
  }
  return error.response.data?.message || fallback
}

// { email: 'An account with this email already exists', … } — for showing under form fields.
export function getFieldErrors(error) {
  const fieldErrors = {}
  for (const item of error?.response?.data?.errors ?? []) {
    if (item.field && !fieldErrors[item.field]) fieldErrors[item.field] = item.message
  }
  return fieldErrors
}
