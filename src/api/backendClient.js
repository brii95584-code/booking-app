const API_BASE = 'http://127.0.0.1:3001/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const backend = {
  async register({ email, password, full_name }) {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name }),
    });
  },

  async login({ email, password }) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async me(email) {
    return request('/auth/me', {
      method: 'GET',
      headers: { 'x-user-email': email },
    });
  },

  async updateRole(email, user_type) {
    return request('/auth/update-role', {
      method: 'POST',
      body: JSON.stringify({ email, user_type }),
    });
  },
};
