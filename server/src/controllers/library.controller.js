import { matchedData } from 'express-validator'
import { callLibrary, toArray, normalizeReservation } from '../services/librarySoapClient.js'
import { sendSuccess } from '../utils/response.js'

// The REST gateway receives JSON from the React app, calls the SOAP service (XML)
// and converts the SOAP response back into JSON.

// GET /api/library/books?keyword=&category=  ->  SOAP SearchBooks
export async function searchBooks(req, res) {
  const { keyword, category } = matchedData(req, { locations: ['query'] })
  const args = {}
  if (keyword) args.keyword = keyword
  if (category) args.category = category

  const { result, soap } = await callLibrary('SearchBooks', args)
  const books = toArray(result.books?.book)

  sendSuccess(res, { totalResults: result.totalResults, books }, { extra: { soap } })
}

// POST /api/library/reservations  { bookId }  ->  SOAP ReserveBook
export async function reserveBook(req, res) {
  const { result, soap } = await callLibrary('ReserveBook', {
    studentId: req.user.studentId,
    bookId: req.body.bookId,
  })
  sendSuccess(res, normalizeReservation(result.reservation), {
    status: 201,
    message: result.message,
    extra: { soap },
  })
}

// GET /api/library/reservations/my  ->  SOAP GetReservations
export async function myReservations(req, res) {
  const { result, soap } = await callLibrary('GetReservations', { studentId: req.user.studentId })
  const reservations = toArray(result.reservations?.reservation).map(normalizeReservation)
  sendSuccess(res, reservations, { extra: { soap } })
}

// DELETE /api/library/reservations/:reservationId  ->  SOAP CancelReservation
export async function cancelReservation(req, res) {
  const { result, soap } = await callLibrary('CancelReservation', {
    studentId: req.user.studentId,
    reservationId: req.params.reservationId,
  })
  sendSuccess(res, normalizeReservation(result.reservation), {
    message: result.message,
    extra: { soap },
  })
}
