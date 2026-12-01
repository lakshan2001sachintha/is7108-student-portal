export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-'

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-'

export function timeAgo(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, size] of units) {
    const amount = Math.floor(seconds / size)
    if (amount >= 1) return `${amount} ${unit}${amount > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

// Formats a one-line XML string with indentation (used by the SOAP developer view)
export function prettyXml(xml = '') {
  const tokens = xml
    .replace(/>\s+</g, '><')
    .split(/(?=<)|(?<=>)/)
    .filter((t) => t.trim())
  const lines = []
  const pad = (depth) => '  '.repeat(Math.max(depth, 0))
  let depth = 0

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const next = tokens[i + 1]
    const after = tokens[i + 2]

    if (token.startsWith('</')) {
      depth--
      lines.push(pad(depth) + token)
    } else if (token.startsWith('<?') || token.endsWith('/>') || !token.startsWith('<')) {
      lines.push(pad(depth) + token)
    } else if (next && !next.startsWith('<') && after?.startsWith('</')) {
      lines.push(pad(depth) + token + next + after) // <tag>text</tag> on one line
      i += 2
    } else if (next?.startsWith('</')) {
      lines.push(pad(depth) + token + next) // empty element
      i += 1
    } else {
      lines.push(pad(depth) + token)
      depth++
    }
  }
  return lines.join('\n')
}
