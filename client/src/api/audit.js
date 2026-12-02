import api from './client'

export const getAuditLogs = (params = {}) =>
  api.get('/audit-logs', { params }).then((res) => res.data.data)
