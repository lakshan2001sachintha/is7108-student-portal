import { matchedData } from 'express-validator'
import { readData, writeData, nextId } from '../data/store.js'
import { AppError } from '../utils/AppError.js'
import { sendSuccess } from '../utils/response.js'

const newestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)

function findOr404(items, id) {
  const item = items.find((a) => a.id === id)
  if (!item) throw new AppError(404, `Announcement with id ${id} not found`)
  return item
}

// GET /api/announcements?category=&limit=
export function listAnnouncements(req, res) {
  const { category, limit } = req.query
  let items = readData('announcements')
    .filter((a) => !category || a.category === category)
    .sort(newestFirst)
  if (limit) items = items.slice(0, Number(limit))
  sendSuccess(res, items)
}

// GET /api/announcements/:id
export function getAnnouncement(req, res) {
  sendSuccess(res, findOr404(readData('announcements'), req.params.id))
}

// POST /api/announcements
export function createAnnouncement(req, res) {
  const data = matchedData(req, { locations: ['body'] })
  const items = readData('announcements')
  const now = new Date().toISOString()

  const announcement = {
    id: nextId(items),
    title: data.title,
    message: data.message,
    category: data.category,
    priority: data.priority || 'Normal',
    author: req.user.name,
    createdAt: now,
    updatedAt: now,
  }
  items.push(announcement)
  writeData('announcements', items)
  sendSuccess(res, announcement, { status: 201, message: 'Announcement published' })
}

// PUT /api/announcements/:id
export function updateAnnouncement(req, res) {
  const changes = matchedData(req, { locations: ['body'] })
  if (Object.keys(changes).length === 0) throw new AppError(400, 'No valid fields were sent to update')

  const items = readData('announcements')
  const announcement = findOr404(items, req.params.id)
  Object.assign(announcement, changes, { updatedAt: new Date().toISOString() })
  writeData('announcements', items)
  sendSuccess(res, announcement, { message: 'Announcement updated' })
}

// DELETE /api/announcements/:id
export function deleteAnnouncement(req, res) {
  const items = readData('announcements')
  const announcement = findOr404(items, req.params.id)
  writeData('announcements', items.filter((a) => a.id !== announcement.id))
  sendSuccess(res, { id: announcement.id }, { message: 'Announcement deleted' })
}
