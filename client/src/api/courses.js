import api from './client'

// Course Management REST service – /api/courses

export const getCourses = (search = '') =>
  api.get('/courses', { params: search ? { search } : {} }).then((res) => res.data.data)

export const getMyCourses = () => api.get('/courses/my').then((res) => res.data.data)

export const registerForCourse = (id) => api.post(`/courses/${id}/register`).then((res) => res.data)

export const dropCourse = (id) => api.delete(`/courses/${id}/register`).then((res) => res.data)

// Admin
export const getCourseStudents = (id) => api.get(`/courses/${id}/students`).then((res) => res.data.data)

export const createCourse = (course) => api.post('/courses', course).then((res) => res.data)

export const updateCourse = (id, changes) => api.put(`/courses/${id}`, changes).then((res) => res.data)

export const deleteCourse = (id) => api.delete(`/courses/${id}`).then((res) => res.data)
