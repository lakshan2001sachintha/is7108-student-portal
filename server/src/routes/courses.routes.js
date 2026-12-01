import { Router } from 'express'
import {
  listCourses,
  myCourses,
  getCourse,
  courseStudents,
  createCourse,
  updateCourse,
  deleteCourse,
  registerForCourse,
  dropCourse,
} from '../controllers/courses.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  listCourseRules,
  createCourseRules,
  updateCourseRules,
  courseIdRules,
} from '../validators/course.validators.js'

const router = Router()

router.use(authenticate)

router.get('/', listCourseRules, validate, listCourses)
router.get('/my', authorize('student'), myCourses)
router.get('/:id', courseIdRules, validate, getCourse)
router.get('/:id/students', authorize('admin'), courseIdRules, validate, courseStudents)

router.post('/', authorize('admin'), createCourseRules, validate, createCourse)
router.put('/:id', authorize('admin'), updateCourseRules, validate, updateCourse)
router.delete('/:id', authorize('admin'), courseIdRules, validate, deleteCourse)

router.post('/:id/register', authorize('student'), courseIdRules, validate, registerForCourse)
router.delete('/:id/register', authorize('student'), courseIdRules, validate, dropCourse)

export default router
