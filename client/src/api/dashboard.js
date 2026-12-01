import api from './client'

export const getStudentDashboard = () => api.get('/dashboard/student').then((res) => res.data.data)

export const getAdminDashboard = () => api.get('/dashboard/admin').then((res) => res.data.data)
