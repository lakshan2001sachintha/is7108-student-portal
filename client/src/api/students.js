import api from './client'

// Student Management REST service – GET, POST, PUT, DELETE /api/students

export const getStudents = (params = {}) =>
  api.get('/students', { params }).then((res) => res.data.data)

export const getStudent = (id) => api.get(`/students/${id}`).then((res) => res.data.data)

export const createStudent = (student) => api.post('/students', student).then((res) => res.data)

export const updateStudent = (id, changes) => api.put(`/students/${id}`, changes).then((res) => res.data)

export const deleteStudent = (id) => api.delete(`/students/${id}`).then((res) => res.data)
