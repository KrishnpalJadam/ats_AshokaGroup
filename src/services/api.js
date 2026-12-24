const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'ashoka_ats_jwt_token';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken() {
  setAuthToken('');
}

export function buildDocumentPreviewUrl(url, fileName = 'document.pdf', download = false) {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (clean.includes('res.cloudinary.com')) {
    const params = new URLSearchParams({
      url: clean,
      fileName: fileName || 'document.pdf',
      ...(download ? { download: '1' } : {}),
    });
    return `${API_BASE}/uploads/preview?${params.toString()}`;
  }
  return clean;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : { message: await response.text().catch(() => '') };

  if (!response.ok) {
    const error = new Error(data.error || data.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
  const token = auth ? getAuthToken() : '';
  const requestHeaders = { ...headers };

  let requestBody = body;
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
    requestBody = JSON.stringify(body);
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: requestHeaders,
    body: requestBody,
  });

  if (response.status === 401 && auth) {
    clearAuthToken();
  }

  return parseResponse(response);
}

export async function uploadFileToCloud(file, folder = 'general') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  return apiRequest('/uploads', {
    method: 'POST',
    body: formData,
  });
}
