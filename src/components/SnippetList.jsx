import { FileCode2 } from 'lucide-react'
import { LANGUAGE_COLORS, langLabel } from '../utils/languages'

function LangDot({ language }) {
  const color = LANGUAGE_COLORS[language] ?? '#6b7280'
  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-none"
      style={{ backgroundColor: color }}
    />
  )
}

function timeAgo(ts) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export default function SnippetList({ snippets, selectedId, onSelect, loading }) {
  if (loading) {
    return (
      <div className="flex flex-col gap-1 p-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-white/5 animate-pulse" />
        ))}
      </div>
    )
  }

  if (snippets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <FileCode2 size={24} className="text-slate-700 mb-2" />
        <p className="text-xs text-slate-600">No snippets found</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5 p-2">
      {snippets.map(s => (
        <button
          key={s.id}
          onClick={() => onSelect(s)}
          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
            selectedId === s.id
              ? 'bg-violet-600/20 border border-violet-500/30'
              : 'hover:bg-white/5 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <LangDot language={s.language} />
            <span className="text-xs font-medium text-slate-200 truncate flex-1">
              {s.title || 'Untitled snippet'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pl-4">
            <span className="text-[11px] text-slate-600 truncate">
              {langLabel(s.language)}
            </span>
            <span className="text-[11px] text-slate-700 flex-none">{timeAgo(s.createdAt)}</span>
          </div>
          {s.tags.length > 0 && (
            <div className="flex gap-1 flex-wrap pl-4 mt-1">
              {s.tags.slice(0, 3).map(t => (
                <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-500">
                  #{t}
                </span>
              ))}
              {s.tags.length > 3 && (
                <span className="text-[10px] text-slate-600">+{s.tags.length - 3}</span>
              )}
            </div>
          )}
        </button>
      ))}
    </div>
  )
}
