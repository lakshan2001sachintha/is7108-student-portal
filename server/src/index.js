import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { seed } from './data/store.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { sendSuccess } from './utils/response.js'
import authRoutes from './routes/auth.routes.js'
import studentRoutes from './routes/students.routes.js'
import courseRoutes from './routes/courses.routes.js'
import announcementRoutes from './routes/announcements.routes.js'
import requestRoutes from './routes/requests.routes.js'

const app = express()
const PORT = process.env.PORT || 3000
const SOAP_BASE_URL = process.env.SOAP_BASE_URL || 'http://localhost:8000'

// Create storage files from the sample data on first run
seed()

app.use(cors())
app.use(express.json())

// Health check: reports the status of this API and the Library SOAP service
app.get('/api/health', async (req, res) => {
  let library = 'down'
  try {
    const response = await fetch(`${SOAP_BASE_URL}/health`)
    if (response.ok) library = 'up'
  } catch {
    library = 'down'
  }
  sendSuccess(res, {
    services: { portal: 'up', library },
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/requests', requestRoutes)

app.use('/api', notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Portal REST API running on http://localhost:${PORT}`)
})
