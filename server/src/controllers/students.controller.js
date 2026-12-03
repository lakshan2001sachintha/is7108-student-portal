import bcrypt from 'bcryptjs'
import { matchedData } from 'express-validator'
import { nextId, readData, readStudentAccounts, writeData, writeStudentAccounts } from '../data/store.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'
import { recordAudit } from '../services/auditLog.js'

function findStudentOr404(students, id) {
  const student = students.find((s) => s.id === id)
  if (!student) throw new AppError(404, `Student with id ${id} not found`)
  return student
}

// regNo and email must be unique (students and login accounts)
function checkUnique({ regNo, email }, students, users, ignoreStudentId) {
  if (regNo && students.some((s) => s.regNo === regNo && s.id !== ignoreStudentId)) {
    throw new AppError(409, `Registration number ${regNo} already exists`)
  }
  if (
    email &&
    (students.some((s) => s.email === email && s.id !== ignoreStudentId) ||
      users.some((u) => u.email === email && u.studentId !== ignoreStudentId))
  ) {
    throw new AppError(409, `Email ${email} is already in use`)
  }
}

// GET /api/students?search=&faculty=&year=
export function listStudents(req, res) {
  const { search = '', faculty, year } = req.query
  const term = String(search).trim().toLowerCase()
  const registrations = readData('registrations')

  const students = readData('students')
    .filter((s) =>
      !term ||
      s.name.toLowerCase().includes(term) ||
      s.regNo.toLowerCase().includes(term) ||
      s.email.toLowerCase().includes(term),
    )
    .filter((s) => !faculty || s.faculty === faculty)
    .filter((s) => !year || s.year === Number(year))
    .map((s) => ({
      ...s,
      courseCount: registrations.filter((r) => r.studentId === s.id).length,
    }))

  sendSuccess(res, students)
}

// GET /api/students/:id  (admin, or the student viewing their own record)
export function getStudent(req, res) {
  const { id } = req.params
  if (req.user.role !== 'admin' && req.user.studentId !== id) {
    throw new AppError(403, 'You can only view your own student record')
  }
  const student = findStudentOr404(readData('students'), id)
  const courseCount = readData('registrations').filter((r) => r.studentId === id).length
  sendSuccess(res, { ...student, courseCount })
}

// POST /api/students
export async function createStudent(req, res) {
  const data = matchedData(req, { locations: ['body'] })
  // Every student gets a login account. Default password = registration number.
  const passwordHash = await bcrypt.hash(data.regNo, 10)

  // Keep the read, uniqueness checks, ID allocation, and commit synchronous.
  const { students, users } = readStudentAccounts()
  checkUnique(data, students, users)

  const now = new Date().toISOString()
  const student = {
    id: nextId(students),
    regNo: data.regNo,
    name: data.name,
    email: data.email,
    faculty: data.faculty,
    degree: data.degree,
    year: data.year,
    phone: data.phone,
    address: data.address || '',
    status: data.status || 'Active',
    createdAt: now,
    updatedAt: now,
  }
  students.push(student)

  users.push({
    id: nextId(users),
    name: student.name,
    email: student.email,
    passwordHash,
    role: 'student',
    studentId: student.id,
  })

  writeStudentAccounts({ students, users })
  try {
    recordAudit(req, {
      action: 'CREATE',
      resource: 'Student',
      resourceId: student.id,
      description: `Created student record #${student.id}`,
    })
  } catch (error) {
    // The student and login are already committed.
    console.error('Could not record student creation in Audit History:', error)
  }

  sendSuccess(res, student, {
    status: 201,
    message: `Student added. Default password is the registration number (${student.regNo}).`,
  })
}

// PUT /api/students/:id
export function updateStudent(req, res) {
  const { id } = req.params
  const changes = matchedData(req, { locations: ['body'] })
  if (Object.keys(changes).length === 0) {
    throw new AppError(400, 'No valid fields were sent to update')
  }

  const { students, users } = readStudentAccounts()
  const student = findStudentOr404(students, id)
  checkUnique(changes, students, users, id)

  Object.assign(student, changes, { updatedAt: new Date().toISOString() })

  // Keep the login account in sync
  const user = users.find((u) => u.studentId === id)
  if (user) {
    user.name = student.name
    user.email = student.email
  }

  writeStudentAccounts({ students, users })
  recordAudit(req, {
    action: 'UPDATE',
    resource: 'Student',
    resourceId: student.id,
    description: `Updated student record #${student.id} (${Object.keys(changes).join(', ')})`,
  })
  sendSuccess(res, student, { message: 'Student updated successfully' })
}

// DELETE /api/students/:id  (also removes the login account, registrations and requests)
export function deleteStudent(req, res) {
  const { id } = req.params
  const { students, users } = readStudentAccounts()
  const student = findStudentOr404(students, id)

  writeStudentAccounts({
    students: students.filter((s) => s.id !== id),
    users: users.filter((u) => u.studentId !== id),
  })
  writeData('registrations', readData('registrations').filter((r) => r.studentId !== id))
  writeData('requests', readData('requests').filter((r) => r.studentId !== id))

  sendSuccess(res, { id }, { message: `Student ${student.regNo} deleted successfully` })
}
