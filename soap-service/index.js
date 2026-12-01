import express from 'express'

const app = express()
const PORT = process.env.PORT || 8000

app.get('/health', (req, res) => {
  res.json({ service: 'Library SOAP Service', status: 'up' })
})

app.listen(PORT, () => {
  console.log(`Library SOAP service running on http://localhost:${PORT}`)
})
