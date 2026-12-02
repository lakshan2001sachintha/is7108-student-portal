import { matchedData } from 'express-validator'
import { readData, writeData, nextId } from '../data/store.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'
import { recordAudit } from '../services/auditLog.js'

function findCourseOr404(courses, id) {
  const course = courses.find((c) => c.id === id)
  if (!course) throw new AppError(404, `Course with id ${id} not found`)
  return course
}

// Adds seat information (and whether the logged-in student is registered)
function withSeats(course, registrations, studentId) {
  const enrolled = registrations.filter((r) => r.courseId === course.id).length
  const result = {
    ...course,
    enrolled,
    seatsLeft: Math.max(course.capacity - enrolled, 0),
    isFull: enrolled >= course.capacity,
  }
  if (studentId) {
    const registration = registrations.find(
      (r) => r.courseId === course.id && r.studentId === studentId,
    )
    result.isRegistered = Boolean(registration)
    if (registration) result.registeredAt = registration.registeredAt
  }
  return result
}

// GET /api/courses?search=
export function listCourses(req, res) {
  const term = String(req.query.search || '').trim().toLowerCase()
  const registrations = readData('registrations')

  const courses = readData('courses')
    .filter((c) =>
      !term ||
      c.code.toLowerCase().includes(term) ||
      c.title.toLowerCase().includes(term) ||
      c.lecturer.toLowerCase().includes(term),
    )
    .map((c) => withSeats(c, registrations, req.user.studentId))

  sendSuccess(res, courses)
}

// GET /api/courses/my
export function myCourses(req, res) {
  const registrations = readData('registrations')
  const courses = readData('courses')
    .map((c) => withSeats(c, registrations, req.user.studentId))
    .filter((c) => c.isRegistered)

  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0)
  sendSuccess(res, { courses, totalCredits })
}

// GET /api/courses/:id
export function getCourse(req, res) {
  const course = findCourseOr404(readData('courses'), req.params.id)
  sendSuccess(res, withSeats(course, readData('registrations'), req.user.studentId))
}

// GET /api/courses/:id/students  (admin: who registered)
export function courseStudents(req, res) {
  findCourseOr404(readData('courses'), req.params.id)
  const students = readData('students')
  const list = readData('registrations')
    .filter((r) => r.courseId === req.params.id)
    .map((r) => {
      const s = students.find((st) => st.id === r.studentId)
      return s && { id: s.id, regNo: s.regNo, name: s.name, email: s.email, registeredAt: r.registeredAt }
    })
    .filter(Boolean)
  sendSuccess(res, list)
}

// POST /api/courses
export function createCourse(req, res) {
  const data = matchedData(req, { locations: ['body'] })
  const courses = readData('courses')
  if (courses.some((c) => c.code === data.code)) {
    throw new AppError(409, `Course code ${data.code} already exists`)
  }

  const course = { id: nextId(courses), description: '', ...data }
  courses.push(course)
  writeData('courses', courses)
  recordAudit(req, {
    action: 'CREATE',
    resource: 'Course',
    resourceId: course.id,
    description: `Created course ${course.code} - ${course.title}`,
  })
  sendSuccess(res, withSeats(course, []), { status: 201, message: 'Course created successfully' })
}

// PUT /api/courses/:id
export function updateCourse(req, res) {
  const { id } = req.params
  const changes = matchedData(req, { locations: ['body'] })
  if (Object.keys(changes).length === 0) throw new AppError(400, 'No valid fields were sent to update')

  const courses = readData('courses')
  const registrations = readData('registrations')
  const course = findCourseOr404(courses, id)

  if (changes.code && courses.some((c) => c.code === changes.code && c.id !== id)) {
    throw new AppError(409, `Course code ${changes.code} already exists`)
  }
  const enrolled = registrations.filter((r) => r.courseId === id).length
  if (changes.capacity !== undefined && changes.capacity < enrolled) {
    throw new AppError(409, `Capacity cannot be less than the ${enrolled} students already registered`)
  }

  Object.assign(course, changes)
  writeData('courses', courses)
  recordAudit(req, {
    action: 'UPDATE',
    resource: 'Course',
    resourceId: course.id,
    description: `Updated course ${course.code} (${Object.keys(changes).join(', ')})`,
  })
  sendSuccess(res, withSeats(course, registrations), { message: 'Course updated successfully' })
}

// DELETE /api/courses/:id  (also removes its registrations)
export function deleteCourse(req, res) {
  const { id } = req.params
  const courses = readData('courses')
  const course = findCourseOr404(courses, id)

  writeData('courses', courses.filter((c) => c.id !== id))
  writeData('registrations', readData('registrations').filter((r) => r.courseId !== id))
  recordAudit(req, {
    action: 'DELETE',
    resource: 'Course',
    resourceId: course.id,
    description: `Deleted course ${course.code} - ${course.title}`,
  })
  sendSuccess(res, { id }, { message: `Course ${course.code} deleted successfully` })
}

// POST /api/courses/:id/register
export function registerForCourse(req, res) {
  const { id } = req.params
  const { studentId } = req.user
  const course = findCourseOr404(readData('courses'), id)
  const registrations = readData('registrations')

  if (registrations.some((r) => r.courseId === id && r.studentId === studentId)) {
    throw new AppError(409, `You are already registered for ${course.code}`)
  }
  const enrolled = registrations.filter((r) => r.courseId === id).length
  if (enrolled >= course.capacity) {
    throw new AppError(409, `${course.code} is full. No seats left.`)
  }

  const registration = {
    id: nextId(registrations),
    studentId,
    courseId: id,
    registeredAt: new Date().toISOString(),
  }
  registrations.push(registration)
  writeData('registrations', registrations)

  sendSuccess(res, withSeats(course, registrations, studentId), {
    status: 201,
    message: `Successfully registered for ${course.code} - ${course.title}`,
  })
}

// DELETE /api/courses/:id/register  (drop a course)
export function dropCourse(req, res) {
  const { id } = req.params
  const { studentId } = req.user
  const course = findCourseOr404(readData('courses'), id)
  const registrations = readData('registrations')

  if (!registrations.some((r) => r.courseId === id && r.studentId === studentId)) {
    throw new AppError(404, `You are not registered for ${course.code}`)
  }
  const remaining = registrations.filter((r) => !(r.courseId === id && r.studentId === studentId))
  writeData('registrations', remaining)

  sendSuccess(res, withSeats(course, remaining, studentId), {
    message: `You have dropped ${course.code} - ${course.title}`,
  })
}
