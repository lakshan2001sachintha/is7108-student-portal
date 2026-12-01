import { Router } from 'express'
import {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/students.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  createStudentRules,
  updateStudentRules,
  studentIdRules,
} from '../validators/student.validators.js'

const router = Router()

router.use(authenticate)

router.get('/', authorize('admin'), listStudents)                                     // read all
router.get('/:id', studentIdRules, validate, getStudent)                              // read one
router.post('/', authorize('admin'), createStudentRules, validate, createStudent)     // create
router.put('/:id', authorize('admin'), updateStudentRules, validate, updateStudent)   // update
router.delete('/:id', authorize('admin'), studentIdRules, validate, deleteStudent)    // delete

export default router
