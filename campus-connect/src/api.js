const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const ML_URL = import.meta.env.VITE_ML_URL || 'http://localhost:8000';

const TOKEN_KEY = 'campus_token';

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

function parseErrorBody(body, fallback) {
  if (!body) return fallback;
  if (typeof body.error === 'string' && body.error) return body.error;
  if (Array.isArray(body.detail)) {
    return body.detail
      .map((d) => `${d.loc?.[d.loc.length - 1] ?? 'field'}: ${d.msg}`)
      .join(' | ');
  }
  if (typeof body.detail === 'string' && body.detail) return body.detail;
  return fallback;
}

async function requestRaw(baseUrl, path, options = {}, withAuth = true) {
  const token = withAuth ? getToken() : null;
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      message = parseErrorBody(body, message);
    } catch {
      // non-JSON response
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res;
}

async function request(path, options = {}) {
  const res = await requestRaw(API_URL, path, options, true);
  return res.json();
}

function sendJson(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

// Events
export async function getEvents(params) {
  if (params === undefined) {
    return request('/events');
  }

  const qs = new URLSearchParams();
  if (params.category && params.category !== 'All') qs.set('category', params.category);
  if (params.q && params.q.trim()) qs.set('q', params.q.trim());
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  const res = await requestRaw(API_URL, `/events${suffix}`, {}, true);
  const items = await res.json();
  const headerTotal = res.headers.get('X-Total-Count');
  const total = headerTotal !== null ? Number(headerTotal) : items.length;
  return { items, total };
}

export const getEvent = (id) => request(`/events/${id}`);
export const createEvent = (event) => request('/events', sendJson('POST', event));
export const updateEvent = (id, event) => request(`/events/${id}`, sendJson('PUT', event));
export const deleteEvent = (id) => request(`/events/${id}`, { method: 'DELETE' });

// RSVPs
export const rsvpEvent = (id) => request(`/events/${id}/rsvp`, { method: 'POST' });
export const cancelRsvp = (id) => request(`/events/${id}/rsvp`, { method: 'DELETE' });
export const getMyRsvps = () => request('/users/me/rsvps');

// Users & Auth
export const getUsers = () => request('/users');
export const registerUser = (data) => request('/auth/register', sendJson('POST', data));
export const loginUser = (data) => request('/auth/login', sendJson('POST', data));
export const getMe = () => request('/auth/me');

// ML Service
export async function getModelInfo() {
  try {
    const res = await requestRaw(ML_URL, '/model-info', {}, false);
    return res.json();
  } catch (err) {
    if (err.message === 'Failed to fetch') {
      throw new Error(`Could not reach the ML service at ${ML_URL}.`, { cause: err });
    }
    throw err;
  }
}

export async function predictPlacement(payload) {
  try {
    const res = await requestRaw(ML_URL, '/predict', sendJson('POST', payload), false);
    return res.json();
  } catch (err) {
    if (err.message === 'Failed to fetch') {
      throw new Error(`Could not reach the ML service at ${ML_URL}. Make sure it is running.`, {
        cause: err,
      });
    }
    throw err;
  }
}
