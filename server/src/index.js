import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 3000
const SOAP_BASE_URL = process.env.SOAP_BASE_URL || 'http://localhost:8000'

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

  res.json({
    success: true,
    data: {
      services: { portal: 'up', library },
      timestamp: new Date().toISOString(),
    },
  })
})

app.listen(PORT, () => {
  console.log(`Portal REST API running on http://localhost:${PORT}`)
})
