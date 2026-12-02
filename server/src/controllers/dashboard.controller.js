import { readData } from '../data/store.js'
import { REQUEST_STATUSES } from '../constants.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'
import { callLibrary, toArray, normalizeReservation } from '../services/librarySoapClient.js'

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)

// Active book reservations come from the Library SOAP service
async function activeReservations(studentId) {
  try {
    const { result } = await callLibrary('GetReservations', { studentId })
    return toArray(result.reservations?.reservation)
      .map(normalizeReservation)
      .filter((r) => r.status === 'Reserved')
  } catch {
    return null // library service unavailable – dashboard still works
  }
}

// GET /api/dashboard/student
export async function studentDashboard(req, res) {
  const { studentId } = req.user
  const student = readData('students').find((s) => s.id === studentId)
  if (!student) throw new AppError(404, 'Student record not found')

  const courses = readData('courses')
  const myCourseIds = readData('registrations')
    .filter((r) => r.studentId === studentId)
    .map((r) => r.courseId)
  const myCourses = courses.filter((c) => myCourseIds.includes(c.id))
  const myRequests = readData('requests').filter((r) => r.studentId === studentId).sort(newestFirst)
  const reservations = await activeReservations(studentId)

  sendSuccess(res, {
    student,
    stats: {
      courses: myCourses.length,
      credits: myCourses.reduce((sum, c) => sum + c.credits, 0),
      pendingRequests: myRequests.filter((r) => r.status === 'Pending').length,
      totalRequests: myRequests.length,
      reservations: reservations ? reservations.length : null,
    },
    myCourses,
    reservations: reservations || [],
    libraryStatus: reservations ? 'up' : 'down',
    recentRequests: myRequests.slice(0, 3),
    announcements: readData('announcements').sort(newestFirst).slice(0, 3),
  })
}

// GET /api/dashboard/admin
export function adminDashboard(req, res) {
  const students = readData('students')
  const courses = readData('courses')
  const registrations = readData('registrations')
  const requests = readData('requests').sort(newestFirst)
  const announcements = readData('announcements').sort(newestFirst)
  const recentAuditLogs = readData('auditLogs')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const requestsByStatus = Object.fromEntries(
    REQUEST_STATUSES.map((status) => [status, requests.filter((r) => r.status === status).length]),
  )

  const facultyCounts = {}
  for (const s of students) facultyCounts[s.faculty] = (facultyCounts[s.faculty] || 0) + 1
  const studentsByFaculty = Object.entries(facultyCounts)
    .map(([faculty, count]) => ({ faculty, count }))
    .sort((a, b) => b.count - a.count)

  const popularCourses = courses
    .map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      capacity: c.capacity,
      enrolled: registrations.filter((r) => r.courseId === c.id).length,
    }))
    .sort((a, b) => b.enrolled - a.enrolled)
    .slice(0, 5)

  const recentRequests = requests.slice(0, 5).map((r) => {
    const s = students.find((st) => st.id === r.studentId)
    return { ...r, student: s ? { id: s.id, name: s.name, regNo: s.regNo } : null }
  })

  sendSuccess(res, {
    stats: {
      students: students.length,
      courses: courses.length,
      registrations: registrations.length,
      announcements: announcements.length,
      pendingRequests: requestsByStatus.Pending,
      totalRequests: requests.length,
    },
    requestsByStatus,
    studentsByFaculty,
    popularCourses,
    recentRequests,
    latestAnnouncements: announcements.slice(0, 3),
    recentAuditLogs,
  })
}
