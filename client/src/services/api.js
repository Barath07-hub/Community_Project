const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('vc_token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export const api = {
  // Public
  getPublicStats: () => apiRequest('/vendors/stats/public'),
  getPublicVendors: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.location && params.location !== 'All') qs.set('location', params.location);
    if (params.featured) qs.set('featured', 'true');
    const q = qs.toString();
    return apiRequest(`/vendors${q ? `?${q}` : ''}`);
  },
  getPublicVendorById: (vendorId) => apiRequest(`/vendors/${encodeURIComponent(vendorId)}`),
  getVendorReviews: (vendorId) => apiRequest(`/vendors/${encodeURIComponent(vendorId)}/reviews`),
  submitVendorReview: (vendorId, payload) =>
    apiRequest(`/vendors/${encodeURIComponent(vendorId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getSchemes: () => apiRequest('/schemes'),
  getAnnouncements: (all = false) => apiRequest(`/announcements${all ? '?all=true' : ''}`),

  // Auth
  vendorLogin: (identifier, password) =>
    apiRequest('/auth/vendor/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  adminLogin: (email, password) =>
    apiRequest('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: () => apiRequest('/auth/me'),

  // Vendor registration & dashboard
  registerVendor: (payload) =>
    apiRequest('/vendors/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyVendorProfile: () => apiRequest('/vendors/me'),
  updateMyVendorProfile: (payload) =>
    apiRequest('/vendors/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  uploadMyDocument: (payload) =>
    apiRequest('/vendors/me/documents', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  toggleMyVisibility: (isVisible) =>
    apiRequest('/vendors/me/visibility', {
      method: 'PATCH',
      body: JSON.stringify({ isVisible }),
    }),

  // Notifications
  getNotifications: () => apiRequest('/notifications'),
  markNotificationsRead: (notificationId = null) =>
    apiRequest('/notifications/read', {
      method: 'PATCH',
      body: JSON.stringify({ notificationId }),
    }),

  // Support
  getSupportTickets: (ticketId = '') =>
    apiRequest(`/support${ticketId ? `?ticketId=${encodeURIComponent(ticketId)}` : ''}`),
  createSupportTicket: (payload) =>
    apiRequest('/support', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  respondSupportTicket: (ticketId, payload) =>
    apiRequest(`/support/${encodeURIComponent(ticketId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Admin
  getAdminOverview: () => apiRequest('/admin/overview'),
  getAdminVendors: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    const q = qs.toString();
    return apiRequest(`/admin/vendors${q ? `?${q}` : ''}`);
  },
  getAdminVendorDetail: (vendorId) => apiRequest(`/admin/vendors/${encodeURIComponent(vendorId)}`),
  updateVendorStatus: (vendorId, payload) =>
    apiRequest(`/admin/vendors/${encodeURIComponent(vendorId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  sendMissingDocNotice: (vendorId, note) =>
    apiRequest(`/admin/vendors/${encodeURIComponent(vendorId)}/missing-docs`, {
      method: 'PATCH',
      body: JSON.stringify({ note }),
    }),
  adminUpdateVendor: (vendorId, payload) =>
    apiRequest(`/admin/vendors/${encodeURIComponent(vendorId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  createAnnouncement: (payload) =>
    apiRequest('/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteAnnouncement: (announcementId) =>
    apiRequest(`/announcements/${encodeURIComponent(announcementId)}`, {
      method: 'DELETE',
    }),
};
