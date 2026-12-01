import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { prettyXml } from '../../utils/format'

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Very small syntax highlighter for XML and JSON (input is escaped first, so it is safe)
function highlightXml(xml) {
  return escapeHtml(prettyXml(xml))
    .replace(/(&lt;\/?)([\w:.-]+)/g, '$1<span class="text-sky-300">$2</span>')
    .replace(/([\w:.-]+)=(&quot;.*?&quot;)/g, '<span class="text-violet-300">$1</span>=<span class="text-amber-200">$2</span>')
    .replace(/(&gt;)([^&\n]+)(&lt;\/)/g, '$1<span class="text-emerald-300">$2</span>$3')
}

function highlightJson(json) {
  return escapeHtml(JSON.stringify(json, null, 2))
    .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="text-sky-300">$1</span>$2')
    .replace(/:\s(&quot;.*?&quot;)/g, ': <span class="text-emerald-300">$1</span>')
    .replace(/:\s(-?\d+\.?\d*|true|false|null)/g, ': <span class="text-amber-200">$1</span>')
}

export default function CodeBlock({ code, language = 'xml', className = '' }) {
  const [copied, setCopied] = useState(false)
  const text = language === 'xml' ? prettyXml(code || '') : JSON.stringify(code, null, 2)
  const html = language === 'xml' ? highlightXml(code || '') : highlightJson(code)

  async function copy() {
    await navigator.clipboard?.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={copy}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/20"
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="scrollbar-thin max-h-[26rem] overflow-auto rounded-xl bg-slate-950 p-4 pr-24 font-mono text-[12.5px] leading-relaxed text-slate-300">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  )
}
