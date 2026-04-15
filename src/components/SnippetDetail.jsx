import { useEffect, useState } from 'react'
import { Pencil, Trash2, Copy, Check, Calendar } from 'lucide-react'
import Prism from 'prismjs'

// Load order matters — dependencies must come before dependents
import 'prismjs/components/prism-markup'        // html (no deps)
import 'prismjs/components/prism-css'           // css (no deps)
import 'prismjs/components/prism-clike'         // base for c/java/js
import 'prismjs/components/prism-javascript'    // needs clike
import 'prismjs/components/prism-typescript'    // needs javascript
import 'prismjs/components/prism-jsx'           // needs markup + javascript
import 'prismjs/components/prism-tsx'           // needs typescript + jsx
import 'prismjs/components/prism-c'             // needs clike
import 'prismjs/components/prism-cpp'           // needs c
import 'prismjs/components/prism-java'          // needs clike
import 'prismjs/components/prism-kotlin'        // needs clike
import 'prismjs/components/prism-csharp'        // needs clike
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-dart'
import 'prismjs/components/prism-go'
import 'prismjs/components/prism-rust'
import 'prismjs/components/prism-php'
import 'prismjs/components/prism-swift'
import 'prismjs/components/prism-ruby'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-sql'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-yaml'
import 'prismjs/components/prism-markdown'

import { LANGUAGE_COLORS, langLabel } from '../utils/languages'

const PRISM_MAP = {
  jsx: 'jsx',
  tsx: 'tsx',
  html: 'markup',
  bash: 'bash',
  shell: 'bash',
}

function resolve(lang) {
  return PRISM_MAP[lang] ?? lang
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function safeHighlight(code, lang) {
  try {
    const grammar = Prism.languages[resolve(lang)]
    if (!grammar) return escapeHtml(code)
    return Prism.highlight(code, grammar, resolve(lang))
  } catch {
    return escapeHtml(code)
  }
}

function LangBadge({ language }) {
  const color = LANGUAGE_COLORS[language] ?? '#6b7280'
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border"
      style={{
        backgroundColor: `${color}18`,
        borderColor: `${color}40`,
        color,
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
      {langLabel(language)}
    </span>
  )
}

export default function SnippetDetail({ snippet, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [highlighted, setHighlighted] = useState('')

  useEffect(() => {
    setHighlighted(safeHighlight(snippet.code, snippet.language))
  }, [snippet.id, snippet.code, snippet.language])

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

  const createdDate = new Date(snippet.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  const updatedDate = new Date(snippet.updatedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  const fileExt = resolve(snippet.language) === 'markup' ? 'html' : snippet.language

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-none px-5 py-3 border-b border-white/10 bg-[#161b22] flex items-start justify-between gap-4">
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
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-400 rounded-lg hover:bg-white/5 hover:text-slate-200 transition-colors"
          >
            <Pencil size={12} />
            Edit
          </button>
          <button
            onClick={handleDelete}
            className={`flex items-center gap-1.5 px-3 h-8 text-xs rounded-lg transition-colors ${
              confirmDelete
                ? 'bg-red-600/30 text-red-400 border border-red-500/40 hover:bg-red-600/50'
                : 'text-slate-400 hover:bg-white/5 hover:text-red-400'
            }`}
          >
            <Trash2 size={12} />
            {confirmDelete ? 'Click to confirm' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-3 px-5 py-2.5 border-b border-white/5 flex-wrap">
          <LangBadge language={snippet.language} />
          {snippet.tags.map(tag => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded text-[11px] bg-white/5 border border-white/10 text-slate-500"
            >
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

        <div className="relative m-5">
          <button
            onClick={handleCopy}
            className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 h-7 text-[11px] rounded-md border transition-all z-10 ${
              copied
                ? 'bg-emerald-600/30 border-emerald-500/40 text-emerald-400'
                : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300 hover:border-white/20'
            }`}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>

          <div className="bg-[#0d1117] border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
              </div>
              <span className="text-[11px] text-slate-700 font-mono">
                {snippet.title || 'snippet'}.{fileExt}
              </span>
            </div>
            <div className="overflow-x-auto p-4">
              <pre
                className={`language-${resolve(snippet.language)}`}
                style={{ margin: 0, background: 'transparent', padding: 0 }}
              >
                <code
                  className={`language-${resolve(snippet.language)}`}
                  dangerouslySetInnerHTML={{ __html: highlighted }}
                />
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
