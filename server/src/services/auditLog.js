import { nextId, readData, writeData } from '../data/store.js'

export function recordAudit(req, { action, resource, resourceId, description }) {
  const auditLogs = readData('auditLogs')
  const record = {
    id: nextId(auditLogs),
    adminId: req.user.id,
    adminName: req.user.name,
    action,
    resource,
    resourceId,
    description,
    createdAt: new Date().toISOString(),
  }

  auditLogs.push(record)
  writeData('auditLogs', auditLogs)
  return record
}
