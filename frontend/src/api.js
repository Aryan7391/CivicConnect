/**
 * api.js — AmaKachra frontend API client
 * Drop this in src/api.js and import from here instead of mock.js
 * where real data is needed.
 */

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── Device fingerprint (stable per browser/device) ──────────────────────────
function getFingerprint() {
  let fp = localStorage.getItem('ak_fp');
  if (!fp) {
    fp = `${Date.now()}-${Math.random().toString(36).slice(2)}-${navigator.userAgent.length}`;
    localStorage.setItem('ak_fp', fp);
  }
  return fp;
}

// ─── Base fetch wrapper ───────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const headers = {
    'x-device-fingerprint': getFingerprint(),
    ...options.headers,
  };

  // Don't set Content-Type for FormData — browser sets it with boundary automatically
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const token = localStorage.getItem('ak_admin_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  let data;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    const text = await res.text();
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }

  if (!res.ok) throw new Error(data?.error || `Request failed: ${res.status}`);
  return data;
}

// ─── Reports ──────────────────────────────────────────────────────────────────

/**
 * Fetch all reports with optional filters.
 * @param {{ wardId?, severity?, status?, from?, to? }} filters
 */
export async function fetchReports(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v && v !== 'all') params.append(k, v);
  });
  const qs = params.toString() ? `?${params}` : '';
  return apiFetch(`/reports${qs}`);
}

/**
 * Fetch a single report by ID.
 * @param {string} id  e.g. "BBSR-1234-abc"
 */
export async function fetchReport(id) {
  return apiFetch(`/reports/${id}`);
}

/**
 * Submit a new garbage report.
 * @param {FormData} formData  Must include: wardId, wardName, type, severity, lat, lng
 *                             Optional: photo (File), description, reporter, zone, constituency
 */
export async function submitReport(formData) {
  return apiFetch('/reports', {
    method: 'POST',
    body: formData,
    // Do NOT set Content-Type — browser sets it with boundary for multipart
  });
}

/**
 * Upvote a report (one per device fingerprint).
 * @param {string} id
 */
export async function upvoteReport(id) {
  return apiFetch(`/reports/${id}/upvote`, { method: 'POST' });
}

// ─── Stats & Wards ────────────────────────────────────────────────────────────

/**
 * Get dashboard stats: total, active, resolved, in_progress, wards, mlas, mps
 */
export async function fetchStats() {
  return apiFetch('/reports/stats');
}

/**
 * Get per-ward report counts for map bubble sizing.
 * Returns: { wardCounts: { [wardId]: { total, active, resolved, in_progress } } }
 */
export async function fetchWardCounts() {
  return apiFetch('/reports/ward-counts');
}

// ─── Admin ────────────────────────────────────────────────────────────────────

/**
 * Admin login. Stores JWT in localStorage on success.
 * @param {string} username
 * @param {string} password
 */
export async function adminLogin(username, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (data.token) localStorage.setItem('ak_admin_token', data.token);
  return data;
}

/**
 * Update report status (admin only — requires login first).
 * @param {string} id
 * @param {'active'|'in_progress'|'resolved'} status
 */
export async function updateReportStatus(id, status) {
  return apiFetch(`/reports/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

/**
 * Delete a report (admin only).
 * @param {string} id
 */
export async function deleteReport(id) {
  return apiFetch(`/reports/${id}`, { method: 'DELETE' });
}

export function adminLogout() {
  localStorage.removeItem('ak_admin_token');
}

export function isAdminLoggedIn() {
  return !!localStorage.getItem('ak_admin_token');
}