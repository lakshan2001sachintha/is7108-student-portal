import { Router } from 'express'
import {
  listAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcements.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import {
  listAnnouncementRules,
  createAnnouncementRules,
  updateAnnouncementRules,
  announcementIdRules,
} from '../validators/announcement.validators.js'

const router = Router()

router.use(authenticate)

router.get('/', listAnnouncementRules, validate, listAnnouncements)
router.get('/:id', announcementIdRules, validate, getAnnouncement)
router.post('/', authorize('admin'), createAnnouncementRules, validate, createAnnouncement)
router.put('/:id', authorize('admin'), updateAnnouncementRules, validate, updateAnnouncement)
router.delete('/:id', authorize('admin'), announcementIdRules, validate, deleteAnnouncement)

export default router
