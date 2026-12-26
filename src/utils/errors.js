export function getErrorMessage(error) {
  const status = error.response?.status
  const rawResponseMessage = error.response?.data?.message
  const responseMessage = typeof rawResponseMessage === 'string' && rawResponseMessage.trim()
    ? rawResponseMessage
    : ''
  const responseErrors = error.response?.data?.errors
  const validationMessage = Array.isArray(responseErrors)
    ? responseErrors.map((item) => item?.defaultMessage || item?.message || item).filter(Boolean).join(' ')
    : responseErrors && typeof responseErrors === 'object'
      ? Object.values(responseErrors)
        .flatMap((value) => Array.isArray(value) ? value : [value])
        .filter((value) => typeof value === 'string')
        .join(' ')
      : typeof error.response?.data?.detail === 'string'
        ? error.response.data.detail
        : typeof error.response?.data?.error === 'string'
          ? error.response.data.error
          : ''

  if (status === 401) {
    return responseMessage || 'Your session expired or the login credentials are incorrect. Please sign in again.'
  }

  if (status === 403) {
    return responseMessage || 'You do not have permission to perform this action.'
  }

  if (responseMessage || validationMessage) {
    return responseMessage || validationMessage
  }

  if (error.code === 'ERR_NETWORK') {
    return 'Can’t reach the Krikbuzz API. Check that the backend is running and try again.'
  }

  if ([502, 503, 504].includes(status)) {
    return 'The Krikbuzz API is not responding. Check that the backend is running and try again.'
  }

  if (status === 404) {
    return 'This data is not available yet.'
  }

  return error.message || 'Something went wrong. Please try again.'
}
