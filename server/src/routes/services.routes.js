import { Router } from 'express'
import { serviceRegistry } from '../config/serviceRegistry.js'
import { checkLibraryStatus } from '../services/libraryStatus.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'

const router = Router()

async function withStatus(services) {
  const libraryStatus = await checkLibraryStatus()
  return services.map((s) => ({ ...s, status: s.type === 'SOAP' ? libraryStatus : 'up' }))
}

// GET /api/services  – service discovery
router.get('/', async (req, res) => {
  sendSuccess(res, await withStatus(serviceRegistry))
})

// GET /api/services/:id
router.get('/:id', async (req, res) => {
  const service = serviceRegistry.find((s) => s.id === req.params.id)
  if (!service) throw new AppError(404, `Service "${req.params.id}" not found`)
  const [result] = await withStatus([service])
  sendSuccess(res, result)
})

export default router
