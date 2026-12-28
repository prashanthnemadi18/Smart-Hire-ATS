export const ACCEPTED_RESUME_EXTENSIONS = ['.pdf', '.docx'];
export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const detail = error?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg || String(item)).join(', ');
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please verify the backend is running.';
  }
  return fallback;
}

export function validateResumeFile(file) {
  if (!file) return 'Please select a resume file.';
  const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
  if (!ACCEPTED_RESUME_EXTENSIONS.includes(ext)) {
    return 'Only PDF and DOCX files are supported.';
  }
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return 'File size must be smaller than 5 MB.';
  }
  return null;
}

export function parseDownloadFilename(contentDisposition, fallbackName) {
  if (!contentDisposition) return fallbackName;
  const match = contentDisposition.match(/filename="?([^";\r\n]+)"?/i);
  return match && match[1] ? match[1] : fallbackName;
}
