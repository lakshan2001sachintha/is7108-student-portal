import { Router } from 'express'
import {
  createRequest,
  myRequests,
  listRequests,
  getRequest,
  updateRequestStatus,
  cancelRequest,
} from '../controllers/requests.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  createRequestRules,
  listRequestRules,
  updateStatusRules,
  requestIdRules,
} from '../validators/request.validators.js'

const router = Router()

router.use(authenticate)

router.post('/', authorize('student'), createRequestRules, validate, createRequest)
router.get('/my', authorize('student'), myRequests)
router.get('/', authorize('admin'), listRequestRules, validate, listRequests)
router.get('/:id', requestIdRules, validate, getRequest)
router.put('/:id/status', authorize('admin'), updateStatusRules, validate, updateRequestStatus)
router.delete('/:id', authorize('student'), requestIdRules, validate, cancelRequest)

export default router
