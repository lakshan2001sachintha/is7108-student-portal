import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { seed } from './data/store.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { sendSuccess } from './utils/response.js'
import { checkLibraryStatus } from './services/libraryStatus.js'
import authRoutes from './routes/auth.routes.js'
import studentRoutes from './routes/students.routes.js'
import courseRoutes from './routes/courses.routes.js'
import announcementRoutes from './routes/announcements.routes.js'
import requestRoutes from './routes/requests.routes.js'
import dashboardRoutes from './routes/dashboard.routes.js'
import serviceRoutes from './routes/services.routes.js'
import libraryRoutes from './routes/library.routes.js'
import auditRoutes from './routes/audit.routes.js'

const app = express()
const PORT = process.env.PORT || 3000

if (!process.env.JWT_SECRET) {
  console.warn('JWT_SECRET is not set (copy server/.env.example to server/.env). Using a development secret.')
  process.env.JWT_SECRET = 'development-only-secret'
}

// Create storage files from the sample data on first run
seed()

app.use(cors())
app.use(express.json())

// Health check: reports the status of this API and the Library SOAP service
app.get('/api/health', async (req, res) => {
  sendSuccess(res, {
    services: { portal: 'up', library: await checkLibraryStatus() },
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/requests', requestRoutes)
app.use('/api/library', libraryRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/audit-logs', auditRoutes)

app.use('/api', notFound)
app.use(errorHandler)

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Could not start the REST API on port ${PORT}: ${err.message}`)
    process.exit(1)
  }
  console.log(`Portal REST API running on http://localhost:${PORT}`)
})
