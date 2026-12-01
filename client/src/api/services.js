import api from './client'

// Service discovery: list of every web service in the system
export const getServices = () => api.get('/services').then((res) => res.data.data)

export const getHealth = () => api.get('/health').then((res) => res.data.data)
