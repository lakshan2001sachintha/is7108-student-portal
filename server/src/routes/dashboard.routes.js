import { Router } from 'express'
import { studentDashboard, adminDashboard } from '../controllers/dashboard.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'

const router = Router()

router.use(authenticate)

router.get('/student', authorize('student'), studentDashboard)
router.get('/admin', authorize('admin'), adminDashboard)

export default router
