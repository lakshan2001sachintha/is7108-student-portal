import api from './client'

// Student Request REST service – /api/requests

export const createRequest = (request) => api.post('/requests', request).then((res) => res.data)

export const getMyRequests = () => api.get('/requests/my').then((res) => res.data.data)

export const cancelRequest = (id) => api.delete(`/requests/${id}`).then((res) => res.data)

// Admin
export const getRequests = (params = {}) =>
  api.get('/requests', { params }).then((res) => res.data.data)

export const updateRequestStatus = (id, status, adminNote) =>
  api.put(`/requests/${id}/status`, { status, adminNote }).then((res) => res.data)
