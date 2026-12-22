// Small wrapper around fetch for the notes REST API.
// In production the API is served from the same origin; VITE_API_URL can override it.
const BASE = `${import.meta.env.VITE_API_URL || ''}/api/notes`;

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.details = data.details;
    throw error;
  }
  return data;
}

export const notesApi = {
  list: (search = '') => request(search ? `${BASE}?search=${encodeURIComponent(search)}` : BASE),
  get: (id) => request(`${BASE}/${id}`),
  create: (note) => request(BASE, { method: 'POST', body: JSON.stringify(note) }),
  update: (id, note) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(note) }),
  remove: (id) => request(`${BASE}/${id}`, { method: 'DELETE' }),
};
