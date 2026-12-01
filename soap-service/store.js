import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// JSON file storage for the library system (same idea as the portal server)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SEED_DIR = path.join(__dirname, 'data', 'seed')
const STORAGE_DIR = path.join(__dirname, 'storage')
const COLLECTIONS = ['books', 'reservations']

const filePath = (name) => path.join(STORAGE_DIR, `${name}.json`)

export function seed({ reset = false } = {}) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
  for (const name of COLLECTIONS) {
    if (reset || !fs.existsSync(filePath(name))) {
      fs.copyFileSync(path.join(SEED_DIR, `${name}.json`), filePath(name))
    }
  }
}

export function readData(name) {
  if (!fs.existsSync(filePath(name))) seed()
  return JSON.parse(fs.readFileSync(filePath(name), 'utf-8'))
}

export function writeData(name, data) {
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2))
}
