import soap from 'soap'
import { AppError } from '../utils/AppError.js'

// SOAP client for the external University Library service.
// The client is built from the WSDL, so it knows every operation, message and the endpoint.

const WSDL_URL = () => process.env.LIBRARY_WSDL_URL || 'http://localhost:8000/soap/library?wsdl'
const SOAP_DEBUG = () => process.env.SOAP_DEBUG !== 'false'

// SOAP Fault errorCode (from <detail>) -> HTTP status returned by the REST gateway
const FAULT_STATUS = {
  INVALID_INPUT: 400,
  BOOK_NOT_FOUND: 404,
  RESERVATION_NOT_FOUND: 404,
  ALREADY_RESERVED: 409,
  BOOK_NOT_AVAILABLE: 409,
  RESERVATION_LIMIT: 409,
  INVALID_STATE: 409,
}

let clientPromise = null

// Downloads and parses the WSDL once, then reuses the client
function getClient() {
  if (!clientPromise) {
    clientPromise = soap
      .createClientAsync(WSDL_URL(), { wsdl_options: { timeout: 3000 } })
      .catch((err) => {
        clientPromise = null
        throw err
      })
  }
  return clientPromise
}

const unavailable = () =>
  new AppError(502, 'The Library service is currently unavailable. Please try again later.')

function debugInfo(operation, client, request, response, startedAt, fault = false) {
  if (!SOAP_DEBUG()) return undefined
  return {
    operation,
    endpoint: client.wsdl.services.LibraryService.ports.LibraryPort.location,
    wsdl: WSDL_URL(),
    soapAction: `http://sab.ac.lk/library/${operation}`,
    durationMs: Date.now() - startedAt,
    fault,
    request,
    response,
  }
}

/**
 * Calls a SOAP operation, e.g. callLibrary('SearchBooks', { keyword: 'java' })
 * Returns { result, soap } where result is the parsed SOAP body as a JS object
 * and soap contains the raw XML request/response (for the developer view).
 */
export async function callLibrary(operation, args) {
  let client
  try {
    client = await getClient()
  } catch {
    throw unavailable()
  }

  const startedAt = Date.now()
  try {
    // node-soap builds the XML envelope from args, sends it and parses the XML response
    const [result, rawResponse, , rawRequest] = await client[`${operation}Async`](args, { timeout: 5000 })
    return { result, soap: debugInfo(operation, client, rawRequest, rawResponse, startedAt) }
  } catch (err) {
    const fault = err.root?.Envelope?.Body?.Fault
    if (!fault) {
      // Network error: forget the client so the WSDL is loaded again next time
      clientPromise = null
      throw unavailable()
    }

    // SOAP Fault -> REST error with a suitable HTTP status.
    // Client faults carry a LibraryFault errorCode; anything else is a server-side fault (502).
    const errorCode = fault.detail?.LibraryFault?.errorCode
    const error = errorCode
      ? new AppError(FAULT_STATUS[errorCode] || 400, fault.faultstring)
      : new AppError(502, 'The Library service reported an internal error. Please try again later.')
    error.soap = debugInfo(operation, client, client.lastRequest, err.body, startedAt, true)
    throw error
  }
}

// ---------- helpers to convert the parsed XML into clean JSON ----------

// A list with one element is parsed as an object, an empty list as null
export const toArray = (value) => (value == null ? [] : Array.isArray(value) ? value : [value])

const toDateString = (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value)
const toDateTimeString = (value) => (value instanceof Date ? value.toISOString() : value)

export const normalizeReservation = (r) => ({
  ...r,
  reservedAt: toDateTimeString(r.reservedAt),
  collectBy: toDateString(r.collectBy),
})
