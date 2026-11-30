  const API_ORIGIN = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:5119'
  : 'https://todo-7jq1.onrender.com';

const AUTH_STORAGE_KEY = 'todo_auth_session';

export function getSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session?.expiresAt && new Date(session.expiresAt) <= new Date()) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

async function request(path, options = {}, { auth = true } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (auth) {
    const session = getSession();
    if (session?.token) {
      headers.Authorization = `Bearer ${session.token}`;
    }
  }

  const response = await fetch(`${API_ORIGIN}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && auth) {
    clearSession();
    window.dispatchEvent(new Event('auth:expired'));
    throw new Error('Session expired. Please sign in again.');
  }

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.message) {
        errorMessage = data.message;
      } else if (data?.errors && typeof data.errors === 'object') {
        const firstFieldErrors = Object.values(data.errors).flat();
        if (firstFieldErrors.length > 0) {
          errorMessage = firstFieldErrors[0];
        }
      } else if (data?.title) {
        errorMessage = data.title;
      }
    } catch {
      const text = await response.text();
      if (text) errorMessage = text;
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function loginUser(email, password) {
  const session = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, { auth: false });
  saveSession(session);
  return session;
}

export async function registerUser(email, displayName, password) {
  const session = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, displayName, password }),
  }, { auth: false });
  saveSession(session);
  return session;
}

export function fetchTasks(filter = 'all') {
  return request(`/api/tasks?filter=${encodeURIComponent(filter)}`);
}

export function createTask(title) {
  return request('/api/tasks', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export function updateTask(id, updates) {
  return request(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function reorderTasks(orderedIds) {
  return request('/api/tasks/reorder', {
    method: 'PATCH',
    body: JSON.stringify({ orderedIds }),
  });
}

export function deleteTask(id) {
  return request(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
}

export function bulkDeleteTasks(completedOnly = false) {
  return request(`/api/tasks?completedOnly=${completedOnly}`, {
    method: 'DELETE',
  });
}