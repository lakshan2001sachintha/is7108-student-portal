import { Router } from 'express'
import { listAuditLogs } from '../controllers/audit.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { auditQueryRules } from '../validators/audit.validators.js'

const router = Router()

router.use(authenticate, authorize('admin'))
router.get('/', auditQueryRules, validate, listAuditLogs)

export default router
