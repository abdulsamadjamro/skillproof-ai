const API_BASE = import.meta.env.VITE_API_URL || (window.location.protocol === 'file:' ? 'http://localhost:5000/api' : '/api');
const TOKEN_KEY = 'skillproof_jwt_token';
const isSandbox = () => document.documentElement.dataset.sandbox === 'true';

export function getStoredToken() {
  if (isSandbox()) return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (isSandbox()) return;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, { method = 'GET', body, isFormData = false, token } = {}) {
  if (isSandbox()) throw new Error("Demo sandbox is intentionally offline. No account or API requests are sent.");
  const activeToken = token ?? getStoredToken();
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (activeToken) headers.Authorization = `Bearer ${activeToken}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const err = new Error(payload.error || `Request failed with status ${response.status}`);
    err.status = response.status;
    err.retryable = Boolean(payload.retryable);
    err.details = payload.details;
    throw err;
  }
  return payload;
}

export const api = {
  health: () => apiRequest('/health'),
  getContactConfig: () => apiRequest('/contact/config'),
  submitContactInquiry: (data) => apiRequest('/contact/inquiries', { method: 'POST', body: data }),
  auth: {
    register: (data) => apiRequest('/auth/register', { method: 'POST', body: data }),
    login: (data) => apiRequest('/auth/login', { method: 'POST', body: data }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
    forgotPassword: (email) =>
      apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }),
    resetPassword: (token, password) =>
      apiRequest('/auth/reset-password', { method: 'POST', body: { token, password } }),
    verifyEmail: (token) =>
      apiRequest('/auth/verify-email', { method: 'POST', body: { token } }),
  },
  opportunities: {
    list: (params = '') => apiRequest(`/opportunities${params ? `?${params}` : ''}`),
    create: (data) => apiRequest('/opportunities', { method: 'POST', body: data }),
  },
  applications: {
    list: () => apiRequest('/applications'),
    apply: (data) => apiRequest('/applications', { method: 'POST', body: data }),
    updateStatus: (id, status) =>
      apiRequest(`/applications/${id}/status`, { method: 'PATCH', body: { status } }),
  },
  ai: {
    analyzeResume: (formDataOrJson, isFormData = false) =>
      apiRequest('/ai/resume/analyze', { method: 'POST', body: formDataOrJson, isFormData }),
    skillGap: (targetRole) =>
      apiRequest('/ai/skill-gap/analyze', { method: 'POST', body: { targetRole } }),
    mentorChat: (data) => apiRequest('/ai/mentor/chat', { method: 'POST', body: data }),
    interviewStart: (data) => apiRequest('/ai/interview/start', { method: 'POST', body: data }),
    interviewAnswer: (data) => apiRequest('/ai/interview/answer', { method: 'POST', body: data }),
    analytics: (params = '') => apiRequest(`/ai/analytics/demand${params ? `?${params}` : ''}`),
  },
  subscriptions: {
    catalog: () => apiRequest('/subscriptions/plans'),
    me: () => apiRequest('/subscriptions/me'),
    selectPlan: (data) => apiRequest('/subscriptions/select-plan', { method: 'POST', body: data }),
    requestCredits: (packageId) =>
      apiRequest('/subscriptions/credits/request', { method: 'POST', body: { packageId } }),
  },
};
