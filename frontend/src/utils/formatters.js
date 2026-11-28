export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (data) {
    return {
      message: data.message || fallback,
      errors: Array.isArray(data.errors) ? data.errors : [],
      statusCode: error.response?.status || 500,
    };
  }

  if (error?.message === 'Network Error') {
    return {
      message: 'Unable to reach the server. Check your connection and try again.',
      errors: [],
      statusCode: 0,
    };
  }

  return {
    message: error?.message || fallback,
    errors: [],
    statusCode: error?.response?.status || 500,
  };
}
