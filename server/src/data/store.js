import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Simple JSON file "database".
// Seed files (committed to Git) live in src/data/seed.
// Runtime data (changed by the API) lives in server/storage and is not committed.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SEED_DIR = path.join(__dirname, 'seed')
const STORAGE_DIR = path.resolve(__dirname, '../../storage')

export const COLLECTIONS = ['users', 'students', 'courses', 'registrations', 'announcements', 'requests', 'auditLogs']

const filePath = (name) => path.join(STORAGE_DIR, `${name}.json`)

// Copies seed data into storage. With reset = true existing data is overwritten.
export function seed({ reset = false } = {}) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  for (const name of COLLECTIONS) {
    if (reset || !fs.existsSync(filePath(name))) {
      fs.copyFileSync(path.join(SEED_DIR, `${name}.json`), filePath(name))
    }
  }
}

export function readData(name) {
  if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection: ${name}`)
  if (!fs.existsSync(filePath(name))) seed()
  return JSON.parse(fs.readFileSync(filePath(name), 'utf-8'))
}

export function writeData(name, data) {
  if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection: ${name}`)
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2))
}

export function nextId(items) {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}
