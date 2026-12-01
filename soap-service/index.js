import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import soap from 'soap'
import { libraryService } from './libraryService.js'
import { seed } from './store.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 8000
const SOAP_PATH = '/soap/library'
const LOG_SOAP = process.env.LOG_SOAP !== 'false'

const wsdl = fs.readFileSync(path.join(__dirname, 'library.wsdl'), 'utf-8')

// Create storage files from the sample data on first run
seed()

const app = express()

app.get('/', (req, res) => {
  res.json({
    service: 'University Library SOAP Service',
    endpoint: `http://localhost:${PORT}${SOAP_PATH}`,
    wsdl: `http://localhost:${PORT}${SOAP_PATH}?wsdl`,
    operations: Object.keys(libraryService.LibraryService.LibraryPort),
  })
})

app.get('/health', (req, res) => {
  res.json({ service: 'Library SOAP Service', status: 'up' })
})

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Could not start the Library SOAP service on port ${PORT}: ${err.message}`)
    process.exit(1)
  }

  // Publishes the SOAP endpoint. GET ...?wsdl returns the WSDL document.
  const server = soap.listen(app, SOAP_PATH, libraryService, wsdl)

  // Print every SOAP request/response XML in the terminal (useful for the demo)
  server.log = (type, data) => {
    if (!LOG_SOAP) return
    if (type === 'received') console.log(`\n>>> SOAP request received\n${data}`)
    if (type === 'replied') console.log(`\n<<< SOAP response sent\n${data}`)
  }

  console.log(`Library SOAP service running on http://localhost:${PORT}${SOAP_PATH}`)
  console.log(`WSDL: http://localhost:${PORT}${SOAP_PATH}?wsdl`)
})
