import { Router } from 'express'
import {
  searchBooks,
  reserveBook,
  myReservations,
  cancelReservation,
} from '../controllers/library.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  searchBooksRules,
  reserveBookRules,
  reservationIdRules,
} from '../validators/library.validators.js'

// REST gateway in front of the Library SOAP service
const router = Router()

router.use(authenticate)

router.get('/books', searchBooksRules, validate, searchBooks)
router.post('/reservations', authorize('student'), reserveBookRules, validate, reserveBook)
router.get('/reservations/my', authorize('student'), myReservations)
router.delete('/reservations/:reservationId', authorize('student'), reservationIdRules, validate, cancelReservation)

export default router
