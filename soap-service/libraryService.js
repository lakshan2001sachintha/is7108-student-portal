import { readData, writeData } from './store.js'

const MAX_ACTIVE_RESERVATIONS = 3
const COLLECT_WITHIN_DAYS = 3

// Throws a SOAP 1.1 Fault. node-soap turns this object into a <soap:Fault> XML element.
function soapFault(faultcode, errorCode, message) {
  throw {
    Fault: {
      faultcode: `soap:${faultcode}`,
      faultstring: message,
      detail: { LibraryFault: { errorCode, message } },
      statusCode: 500,
    },
  }
}

const toBookResult = (b) => ({ ...b, available: b.availableCopies > 0 })

function parseStudentId(value) {
  const studentId = Number(value)
  if (!Number.isInteger(studentId) || studentId < 1) {
    soapFault('Client', 'INVALID_INPUT', 'studentId must be a positive integer')
  }
  return studentId
}

// ---------------------------------------------------------------------------
// Operation implementations (names must match the WSDL portType operations)
// ---------------------------------------------------------------------------

function SearchBooks(args) {
  args = args || {} // an empty request element is parsed as null
  const keyword = String(args.keyword ?? '').trim().toLowerCase()
  const category = String(args.category ?? '').trim().toLowerCase()

  if (keyword && keyword.length < 2) {
    soapFault('Client', 'INVALID_INPUT', 'Search keyword must be at least 2 characters')
  }

  const books = readData('books')
    .filter((b) =>
      !keyword ||
      b.title.toLowerCase().includes(keyword) ||
      b.author.toLowerCase().includes(keyword) ||
      b.isbn.includes(keyword) ||
      b.bookId.toLowerCase() === keyword,
    )
    .filter((b) => !category || b.category.toLowerCase() === category)
    .map(toBookResult)

  return { totalResults: books.length, books: { book: books } }
}

function ReserveBook(args) {
  args = args || {} // an empty request element is parsed as null
  const studentId = parseStudentId(args.studentId)
  const bookId = String(args.bookId ?? '').trim().toUpperCase()
  if (!bookId) soapFault('Client', 'INVALID_INPUT', 'bookId is required')

  const books = readData('books')
  const reservations = readData('reservations')
  const book = books.find((b) => b.bookId === bookId)

  if (!book) {
    soapFault('Client', 'BOOK_NOT_FOUND', `Book ${bookId} does not exist in the library catalogue`)
  }
  const active = reservations.filter((r) => r.studentId === studentId && r.status === 'Reserved')
  if (active.some((r) => r.bookId === bookId)) {
    soapFault('Client', 'ALREADY_RESERVED', `You have already reserved "${book.title}"`)
  }
  if (active.length >= MAX_ACTIVE_RESERVATIONS) {
    soapFault('Client', 'RESERVATION_LIMIT', `You can have at most ${MAX_ACTIVE_RESERVATIONS} active reservations`)
  }
  if (book.availableCopies < 1) {
    soapFault('Client', 'BOOK_NOT_AVAILABLE', `"${book.title}" is not available right now. All copies are on loan or reserved.`)
  }

  const now = new Date()
  const collectBy = new Date(now.getTime() + COLLECT_WITHIN_DAYS * 24 * 60 * 60 * 1000)
  const lastNumber = reservations.reduce((max, r) => Math.max(max, Number(r.reservationId.slice(1))), 1000)

  const reservation = {
    reservationId: `R${lastNumber + 1}`,
    studentId,
    bookId: book.bookId,
    title: book.title,
    author: book.author,
    reservedAt: now.toISOString(),
    collectBy: collectBy.toISOString().slice(0, 10),
    status: 'Reserved',
  }

  book.availableCopies -= 1
  reservations.push(reservation)
  writeData('books', books)
  writeData('reservations', reservations)

  return {
    message: `"${book.title}" reserved. Please collect it from shelf ${book.shelf} before ${reservation.collectBy}.`,
    reservation,
  }
}

function GetReservations(args) {
  args = args || {} // an empty request element is parsed as null
  const studentId = parseStudentId(args.studentId)
  const list = readData('reservations')
    .filter((r) => r.studentId === studentId)
    .sort((a, b) => new Date(b.reservedAt) - new Date(a.reservedAt))

  return { totalResults: list.length, reservations: { reservation: list } }
}

function CancelReservation(args) {
  args = args || {} // an empty request element is parsed as null
  const studentId = parseStudentId(args.studentId)
  const reservationId = String(args.reservationId ?? '').trim().toUpperCase()

  const books = readData('books')
  const reservations = readData('reservations')
  const reservation = reservations.find(
    (r) => r.reservationId === reservationId && r.studentId === studentId,
  )

  if (!reservation) {
    soapFault('Client', 'RESERVATION_NOT_FOUND', `Reservation ${reservationId} was not found`)
  }
  if (reservation.status !== 'Reserved') {
    soapFault('Client', 'INVALID_STATE', `Reservation ${reservationId} is already ${reservation.status}`)
  }

  reservation.status = 'Cancelled'
  const book = books.find((b) => b.bookId === reservation.bookId)
  if (book) book.availableCopies = Math.min(book.availableCopies + 1, book.totalCopies)

  writeData('books', books)
  writeData('reservations', reservations)
  return { message: `Reservation ${reservationId} cancelled`, reservation }
}

// Structure required by node-soap: { ServiceName: { PortName: { Operation() } } }
export const libraryService = {
  LibraryService: {
    LibraryPort: {
      SearchBooks,
      ReserveBook,
      GetReservations,
      CancelReservation,
    },
  },
}
