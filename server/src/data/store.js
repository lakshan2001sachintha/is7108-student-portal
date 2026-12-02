import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

// Simple JSON file "database".
// Seed files (committed to Git) live in src/data/seed.
// Runtime data (changed by the API) lives in server/storage and is not committed.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SEED_DIR = path.join(__dirname, 'seed')
const STORAGE_DIR = path.resolve(__dirname, '../../storage')

const ACCOUNT_COLLECTIONS = ['users', 'students']
const OTHER_COLLECTIONS = ['courses', 'registrations', 'announcements', 'requests', 'auditLogs']
export const COLLECTIONS = [...ACCOUNT_COLLECTIONS, ...OTHER_COLLECTIONS]

const filePath = (name) => path.join(STORAGE_DIR, `${name}.json`)
const seedPath = (name) => path.join(SEED_DIR, `${name}.json`)
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf-8'))
const accountsPath = filePath('studentAccounts')

// Copies seed data into storage. With reset = true existing data is overwritten.
export function seed({ reset = false } = {}) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  if (reset || !fs.existsSync(accountsPath)) {
    // Import existing records on upgrade. An explicit reset uses the bundled data.
    const [users, students] = ACCOUNT_COLLECTIONS.map((name) => {
      const legacyPath = filePath(name)
      return readJson(!reset && fs.existsSync(legacyPath) ? legacyPath : seedPath(name))
    })
    writeStudentAccounts({ users, students })
  }

  for (const name of OTHER_COLLECTIONS) {
    if (reset || !fs.existsSync(filePath(name))) {
      fs.copyFileSync(seedPath(name), filePath(name))
    }
  }
}

export function readStudentAccounts() {
  if (!fs.existsSync(accountsPath)) seed()
  return readJson(accountsPath)
}

// Write both collections together so readers always see a complete version.
export function writeStudentAccounts({ users, students }) {
  const stagedPath = `${accountsPath}.${randomUUID()}.tmp`
  try {
    fs.writeFileSync(stagedPath, JSON.stringify({ users, students }, null, 2), { flag: 'wx', flush: true })
    fs.renameSync(stagedPath, accountsPath)
  } finally {
    fs.rmSync(stagedPath, { force: true })
  }
}

export function readData(name) {
  if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection: ${name}`)
  if (ACCOUNT_COLLECTIONS.includes(name)) return readStudentAccounts()[name]
  if (!fs.existsSync(filePath(name))) seed()
  return readJson(filePath(name))
}

export function writeData(name, data) {
  if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection: ${name}`)
  if (ACCOUNT_COLLECTIONS.includes(name)) {
    writeStudentAccounts({ ...readStudentAccounts(), [name]: data })
    return
  }
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2))
}

export function nextId(items) {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1
}
