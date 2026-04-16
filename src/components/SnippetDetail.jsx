import { useMemo, useState } from 'react'
import { Pencil, Trash2, Copy, Check, Calendar } from 'lucide-react'

// highlight.js — import core + each language explicitly (ESM-safe, no ordering issues)
import hljs from 'highlight.js/lib/core'
import langJS   from 'highlight.js/lib/languages/javascript'
import langTS   from 'highlight.js/lib/languages/typescript'
import langXML  from 'highlight.js/lib/languages/xml'       // html / jsx
import langCSS  from 'highlight.js/lib/languages/css'
import langPY   from 'highlight.js/lib/languages/python'
import langJava from 'highlight.js/lib/languages/java'
import langKT   from 'highlight.js/lib/languages/kotlin'
import langDart from 'highlight.js/lib/languages/dart'
import langCPP  from 'highlight.js/lib/languages/cpp'
import langC    from 'highlight.js/lib/languages/c'
import langCS   from 'highlight.js/lib/languages/csharp'
import langGo   from 'highlight.js/lib/languages/go'
import langRust from 'highlight.js/lib/languages/rust'
import langPHP  from 'highlight.js/lib/languages/php'
import langSwift from 'highlight.js/lib/languages/swift'
import langRuby from 'highlight.js/lib/languages/ruby'
import langBash from 'highlight.js/lib/languages/bash'
import langSQL  from 'highlight.js/lib/languages/sql'
import langJSON from 'highlight.js/lib/languages/json'
import langYAML from 'highlight.js/lib/languages/yaml'
import langMD   from 'highlight.js/lib/languages/markdown'

hljs.registerLanguage('javascript', langJS)
hljs.registerLanguage('typescript', langTS)
hljs.registerLanguage('jsx',        langJS)   // jsx → js grammar
hljs.registerLanguage('tsx',        langTS)   // tsx → ts grammar
hljs.registerLanguage('html',       langXML)
hljs.registerLanguage('xml',        langXML)
hljs.registerLanguage('css',        langCSS)
hljs.registerLanguage('python',     langPY)
hljs.registerLanguage('java',       langJava)
hljs.registerLanguage('kotlin',     langKT)
hljs.registerLanguage('dart',       langDart)
hljs.registerLanguage('cpp',        langCPP)
hljs.registerLanguage('c',          langC)
hljs.registerLanguage('csharp',     langCS)
hljs.registerLanguage('go',         langGo)
hljs.registerLanguage('rust',       langRust)
hljs.registerLanguage('php',        langPHP)
hljs.registerLanguage('swift',      langSwift)
hljs.registerLanguage('ruby',       langRuby)
hljs.registerLanguage('bash',       langBash)
hljs.registerLanguage('sql',        langSQL)
hljs.registerLanguage('json',       langJSON)
hljs.registerLanguage('yaml',       langYAML)
hljs.registerLanguage('markdown',   langMD)

import { LANGUAGE_COLORS, langLabel } from '../utils/languages'

function highlight(code, language) {
  if (!code) return ''
  try {
    if (hljs.getLanguage(language)) {
      return hljs.highlight(code, { language, ignoreIllegals: true }).value
    }
    return hljs.highlightAuto(code).value
  } catch {
    return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
}

function LangBadge({ language }) {
  const color = LANGUAGE_COLORS[language] ?? '#6b7280'
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border"
      style={{ backgroundColor: `${color}18`, borderColor: `${color}40`, color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {langLabel(language)}
    </span>
  )
}

export default function SnippetDetail({ snippet, onEdit, onDelete }) {
  const [copied, setCopied]             = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // highlight.js is synchronous — no useEffect needed
  const highlighted = useMemo(
    () => highlight(snippet.code, snippet.language),
    [snippet.code, snippet.language]
  )

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(snippet.code)
    } catch {
      const el = document.createElement('textarea')
      el.value = snippet.code
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDelete() {
    if (confirmDelete) {
      onDelete(snippet.id)
    } else {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    }
  }

  const createdDate  = new Date(snippet.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  const updatedDate  = new Date(snippet.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  const fileExt      = snippet.language === 'html' ? 'html' : snippet.language

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* ── Top bar ── */}
      <div className="flex-none px-5 py-3 border-b border-white/[0.07] bg-[#13161e] flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold text-white truncate">
            {snippet.title || 'Untitled'}
          </h1>
          {snippet.description && (
            <p className="text-xs text-slate-500 mt-0.5 truncate">{snippet.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-none">
          <button
            onClick={onEdit}
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-white/[0.05] hover:text-slate-200 transition-colors"
          >
            <Pencil size={12} />
            Edit
          </button>
          <button
            onClick={handleDelete}
            className={`flex items-center gap-1.5 px-3 h-8 text-xs rounded-lg transition-colors ${
              confirmDelete
                ? 'bg-red-600/25 text-red-400 border border-red-500/30'
                : 'text-slate-500 hover:bg-white/[0.05] hover:text-red-400'
            }`}
          >
            <Trash2 size={12} />
            {confirmDelete ? 'Click to confirm' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* ── Meta bar ── */}
        <div className="flex items-center gap-3 px-5 py-2.5 border-b border-white/[0.05] flex-wrap">
          <LangBadge language={snippet.language} />
          {snippet.tags.map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded-md text-[11px] bg-white/[0.04] border border-white/[0.08] text-slate-500">
              #{tag}
            </span>
          ))}
          <div className="ml-auto flex items-center gap-3 text-[11px] text-slate-700">
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              Created {createdDate}
            </span>
            {snippet.updatedAt !== snippet.createdAt && (
              <span>Updated {updatedDate}</span>
            )}
          </div>
        </div>

        {/* ── Code block ── */}
        <div className="relative m-5">
          <button
            onClick={handleCopy}
            className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 h-7 text-[11px] rounded-md border transition-all z-10 ${
              copied
                ? 'bg-emerald-600/25 border-emerald-500/30 text-emerald-400'
                : 'bg-white/[0.04] border-white/[0.08] text-slate-500 hover:text-slate-300 hover:border-white/20'
            }`}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>

          <div className="bg-[#0d1017] border border-white/[0.07] rounded-xl overflow-hidden">
            {/* Fake window bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.05]">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.07]" />
              </div>
              <span className="text-[11px] text-slate-700 font-mono">
                {snippet.title || 'snippet'}.{fileExt}
              </span>
            </div>

            {/* Highlighted code */}
            <div className="overflow-x-auto p-5">
              <pre style={{ margin: 0, background: 'transparent', padding: 0 }}>
                <code
                  className={`hljs language-${snippet.language}`}
                  dangerouslySetInnerHTML={{ __html: highlighted }}
                  style={{ background: 'transparent', padding: 0, fontSize: '13px', lineHeight: '1.7', fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
                />
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}