import api from './client'

// Library service. React talks JSON to the REST gateway (/api/library),
// and the gateway talks SOAP/XML to the Library web service.
// Every response also contains `soap` = the raw XML request/response (developer view).

export const searchBooks = ({ keyword, category } = {}) => {
  const params = {}
  if (keyword) params.keyword = keyword
  if (category) params.category = category
  return api.get('/library/books', { params }).then((res) => res.data)
}

export const reserveBook = (bookId) =>
  api.post('/library/reservations', { bookId }).then((res) => res.data)

export const getMyReservations = () => api.get('/library/reservations/my').then((res) => res.data)

export const cancelReservation = (reservationId) =>
  api.delete(`/library/reservations/${reservationId}`).then((res) => res.data)

export const DEFAULT_WSDL_URL = 'http://localhost:8000/soap/library?wsdl'
