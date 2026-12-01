// Every successful response has the same JSON shape: { success: true, data, message? }
export function sendSuccess(res, data, { status = 200, message } = {}) {
  const body = { success: true }
  if (message) body.message = message
  body.data = data
  return res.status(status).json(body)
}
