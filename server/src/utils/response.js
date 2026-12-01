// Every successful response has the same JSON shape: { success: true, message?, data, ...extra }
export function sendSuccess(res, data, { status = 200, message, extra } = {}) {
  const body = { success: true }
  if (message) body.message = message
  body.data = data
  if (extra) Object.assign(body, extra)
  return res.status(status).json(body)
}
