import { apiRequest } from './client.js';

export const authApi = {
  register: (body) => apiRequest('/auth/register', { method: 'POST', body }),
  login: (body) => apiRequest('/auth/login', { method: 'POST', body }),
  me: () => apiRequest('/auth/me'),
};

export const userApi = {
  list: () => apiRequest('/users'),
};

export const projectApi = {
  list: () => apiRequest('/projects'),
  create: (body) => apiRequest('/projects', { method: 'POST', body }),
  update: (id, body) => apiRequest(`/projects/${id}`, { method: 'PATCH', body }),
  remove: (id) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),
};

export const issueApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const query = qs.toString();
    return apiRequest(`/issues${query ? `?${query}` : ''}`);
  },
  get: (idOrKey) => apiRequest(`/issues/${idOrKey}`),
  create: (body) => apiRequest('/issues', { method: 'POST', body }),
  update: (id, body) => apiRequest(`/issues/${id}`, { method: 'PATCH', body }),
  remove: (id) => apiRequest(`/issues/${id}`, { method: 'DELETE' }),
  addComment: (issueId, body) =>
    apiRequest(`/issues/${issueId}/comments`, { method: 'POST', body }),
  updateComment: (commentId, body) =>
    apiRequest(`/comments/${commentId}`, { method: 'PATCH', body }),
  deleteComment: (commentId) =>
    apiRequest(`/comments/${commentId}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  stats: () => apiRequest('/dashboard'),
};

