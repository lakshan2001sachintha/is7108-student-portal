import { matchedData } from 'express-validator'
import { readData, writeData, nextId } from '../data/store.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'
import { recordAudit } from '../services/auditLog.js'

// Which status changes are allowed
const NEXT_STATUSES = {
  Pending: ['Approved', 'Rejected'],
  Approved: ['Completed', 'Rejected'],
  Rejected: [],
  Completed: [],
}

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)

function findOr404(items, id) {
  const item = items.find((r) => r.id === id)
  if (!item) throw new AppError(404, `Request with id ${id} not found`)
  return item
}

function withStudent(request, students) {
  const s = students.find((st) => st.id === request.studentId)
  return {
    ...request,
    student: s ? { id: s.id, regNo: s.regNo, name: s.name, faculty: s.faculty, email: s.email } : null,
  }
}

// POST /api/requests  (student)
export function createRequest(req, res) {
  const data = matchedData(req, { locations: ['body'] })
  const { studentId } = req.user
  const requests = readData('requests')

  const duplicate = requests.find(
    (r) => r.studentId === studentId && r.type === data.type && r.status === 'Pending',
  )
  if (duplicate) {
    throw new AppError(409, `You already have a pending "${data.type}" request (${duplicate.refNo})`)
  }

  const id = nextId(requests)
  const now = new Date()
  const request = {
    id,
    refNo: `REQ-${now.getFullYear()}-${String(id).padStart(4, '0')}`,
    studentId,
    type: data.type,
    reason: data.reason,
    copies: data.copies || 1,
    deliveryMethod: data.deliveryMethod || 'Collect from office',
    status: 'Pending',
    adminNote: '',
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  }
  requests.push(request)
  writeData('requests', requests)

  sendSuccess(res, request, {
    status: 201,
    message: `Request submitted. Your reference number is ${request.refNo}`,
  })
}

// GET /api/requests/my  (student)
export function myRequests(req, res) {
  const items = readData('requests')
    .filter((r) => r.studentId === req.user.studentId)
    .sort(newestFirst)
  sendSuccess(res, items)
}

// GET /api/requests?status=  (admin)
export function listRequests(req, res) {
  const { status } = req.query
  const students = readData('students')
  const items = readData('requests')
    .filter((r) => !status || r.status === status)
    .sort(newestFirst)
    .map((r) => withStudent(r, students))
  sendSuccess(res, items)
}

// GET /api/requests/:id  (admin or owner)
export function getRequest(req, res) {
  const request = findOr404(readData('requests'), req.params.id)
  if (req.user.role !== 'admin' && request.studentId !== req.user.studentId) {
    throw new AppError(403, 'You can only view your own requests')
  }
  sendSuccess(res, withStudent(request, readData('students')))
}

// PUT /api/requests/:id/status  (admin)
export function updateRequestStatus(req, res) {
  const { status, adminNote } = matchedData(req, { locations: ['body'] })
  const requests = readData('requests')
  const request = findOr404(requests, req.params.id)

  if (!NEXT_STATUSES[request.status].includes(status)) {
    throw new AppError(
      409,
      `Cannot change status from ${request.status} to ${status}` +
        (NEXT_STATUSES[request.status].length
          ? `. Allowed: ${NEXT_STATUSES[request.status].join(', ')}`
          : ` (${request.status} requests are closed)`),
    )
  }

  request.status = status
  if (adminNote !== undefined) request.adminNote = adminNote
  request.updatedAt = new Date().toISOString()
  writeData('requests', requests)
  if (status === 'Approved' || status === 'Rejected') {
    recordAudit(req, {
      action: status === 'Approved' ? 'APPROVE' : 'REJECT',
      resource: 'Request',
      resourceId: request.id,
      description: `${status} request ${request.refNo}`,
    })
  }

  sendSuccess(res, withStudent(request, readData('students')), {
    message: `Request ${request.refNo} marked as ${status}`,
  })
}

// DELETE /api/requests/:id  (student cancels own pending request)
export function cancelRequest(req, res) {
  const requests = readData('requests')
  const request = findOr404(requests, req.params.id)

  if (request.studentId !== req.user.studentId) {
    throw new AppError(403, 'You can only cancel your own requests')
  }
  if (request.status !== 'Pending') {
    throw new AppError(409, `Only pending requests can be cancelled (this one is ${request.status})`)
  }

  writeData('requests', requests.filter((r) => r.id !== request.id))
  sendSuccess(res, { id: request.id }, { message: `Request ${request.refNo} cancelled` })
}
