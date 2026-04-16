import { FileCode2 } from 'lucide-react'
import { LANGUAGE_COLORS, langLabel } from '../utils/languages'

function timeAgo(ts) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function SnippetList({ snippets, selectedId, onSelect, loading }) {
  if (loading) {
    return (
      <div className="flex flex-col gap-1 px-2 py-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[62px] rounded-lg bg-white/[0.03] animate-pulse" />
        ))}
      </div>
    )
  }

  if (snippets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
        <FileCode2 size={20} className="text-slate-700 mb-2" />
        <p className="text-xs text-slate-600">No snippets found</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5 px-2 py-1">
      {snippets.map(s => {
        const color = LANGUAGE_COLORS[s.language] ?? '#6b7280'
        const active = selectedId === s.id
        return (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={`w-full text-left px-3 py-2.5 rounded-lg transition-all group ${
              active
                ? 'bg-violet-600/15 border border-violet-500/25'
                : 'border border-transparent hover:bg-white/[0.04] hover:border-white/[0.06]'
            }`}
          >
            {/* Top row: title */}
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full flex-none mt-px"
                style={{ backgroundColor: color }}
              />
              <span className={`text-xs font-medium truncate flex-1 ${active ? 'text-slate-100' : 'text-slate-300 group-hover:text-slate-200'}`}>
                {s.title || 'Untitled snippet'}
              </span>
            </div>

            {/* Bottom row: language + time */}
            <div className="flex items-center justify-between pl-3.5">
              <span
                className="text-[11px] font-medium"
                style={{ color: `${color}cc` }}
              >
                {langLabel(s.language)}
              </span>
              <span className="text-[10px] text-slate-700">{timeAgo(s.createdAt)}</span>
            </div>

            {/* Tags */}
            {s.tags.length > 0 && (
              <div className="flex gap-1 flex-wrap pl-3.5 mt-1.5">
                {s.tags.slice(0, 3).map(t => (
                  <span key={t} className="text-[10px] px-1.5 py-px rounded bg-white/[0.04] text-slate-600 border border-white/[0.06]">
                    #{t}
                  </span>
                ))}
                {s.tags.length > 3 && (
                  <span className="text-[10px] text-slate-700">+{s.tags.length - 3}</span>
                )}
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
