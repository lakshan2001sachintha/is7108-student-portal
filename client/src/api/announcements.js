import api from './client'

// Announcement REST service – /api/announcements

export const getAnnouncements = (params = {}) =>
  api.get('/announcements', { params }).then((res) => res.data.data)

export const createAnnouncement = (announcement) =>
  api.post('/announcements', announcement).then((res) => res.data)

export const updateAnnouncement = (id, changes) =>
  api.put(`/announcements/${id}`, changes).then((res) => res.data)

export const deleteAnnouncement = (id) => api.delete(`/announcements/${id}`).then((res) => res.data)
