import { matchedData } from 'express-validator'
import { readData } from '../data/store.js'
import { sendSuccess } from '../utils/response.js'

export function listAuditLogs(req, res) {
  const { search = '', action, resource } = matchedData(req, { locations: ['query'] })
  const term = search.toLowerCase()

  const auditLogs = readData('auditLogs')
    .filter((record) => !action || record.action === action)
    .filter((record) => !resource || record.resource === resource)
    .filter((record) => {
      if (!term) return true
      return [
        record.adminName,
        record.adminId,
        record.action,
        record.resource,
        record.resourceId,
        record.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  sendSuccess(res, auditLogs)
}
