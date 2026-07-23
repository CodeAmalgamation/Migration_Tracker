const BASE_URL = '/api'

function getAuthHeader() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function handleResponse(res) {
  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('role')
    window.location.href = '/login'
    return
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Request failed (${res.status}): ${text}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export const authApi = {
  login: (username, password) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }).then(handleResponse),
}

export function apiFetch(path, options = {}) {
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options.headers,
    },
  }).then(handleResponse)
}

export const adminApi = {
  upload: (file) => {
    const form = new FormData()
    form.append('file', file)
    return fetch(`${BASE_URL}/admin/upload`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
      body: form,
    }).then(handleResponse)
  },
  reset: () => apiFetch('/admin/reset', { method: 'DELETE' }),
  resetReload: () => apiFetch('/admin/reset-reload', { method: 'POST' }),
  export: () => apiFetch('/admin/export'),
  syncTasks: (phase, tasks) => apiFetch('/admin/sync-tasks', {
    method: 'POST',
    body: JSON.stringify({ phase, tasks }),
  }),
}

export const userApi = {
  list: () => apiFetch('/admin/users'),
  create: (data) => apiFetch('/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

export const phaseExternalDepApi = {
  list:   ()              => apiFetch('/phase-external-deps'),
  create: (phase, name)   => apiFetch('/phase-external-deps', { method: 'POST', body: JSON.stringify({ phase, name }) }),
  update: (id, data)      => apiFetch(`/phase-external-deps/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id)            => apiFetch(`/phase-external-deps/${id}`, { method: 'DELETE' }),
}

export const phaseDependencyApi = {
  list:   ()           => apiFetch('/phase-dependencies'),
  add:    (phase, dependsOnPhase) => apiFetch('/phase-dependencies', {
    method: 'POST',
    body: JSON.stringify({ phase, dependsOnPhase }),
  }),
  remove: (id)         => apiFetch(`/phase-dependencies/${id}`, { method: 'DELETE' }),
}

export const taskApi = {
  getPhase: (phase, environment) => {
    const params = new URLSearchParams({ phase })
    if (environment) params.set('environment', environment)
    return apiFetch(`/tasks?${params}`)
  },
  getById: (id) => apiFetch(`/tasks/${id}`),
  phaseStatus: (phase) => apiFetch(`/tasks/phase-status?phase=${phase}`),
  create: (data) => apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiFetch(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' }),
  reorder: (items) => apiFetch('/tasks/reorder', { method: 'PATCH', body: JSON.stringify(items) }),
}
