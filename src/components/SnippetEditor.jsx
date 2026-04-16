import { useState, useRef, useEffect } from 'react'
import { Save, X, ChevronDown } from 'lucide-react'
import { LANGUAGES, LANGUAGE_COLORS } from '../utils/languages'

const inputCls =
  'w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-violet-500/50 focus:bg-white/[0.06] transition outline-none'

// Custom language dropdown — avoids native select contrast issues
function LangPicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  const current = LANGUAGES.find(l => l.value === value) ?? LANGUAGES[0]
  const color = LANGUAGE_COLORS[current.value] ?? '#6b7280'

  useEffect(() => {
    function close(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(p => !p)}
        className="w-full h-9 flex items-center gap-2 px-3 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-slate-200 hover:border-white/[0.14] focus:border-violet-500/50 transition outline-none"
      >
        <span className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: color }} />
        <span className="flex-1 text-left truncate">{current.label}</span>
        <ChevronDown size={13} className={`text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-[#1a1f2e] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
          <div className="max-h-[240px] overflow-y-auto py-1">
            {LANGUAGES.map(l => {
              const c = LANGUAGE_COLORS[l.value] ?? '#6b7280'
              const active = l.value === value
              return (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => { onChange(l.value); setOpen(false) }}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'bg-violet-600/20 text-violet-200'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: c }} />
                  {l.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function SnippetEditor({ snippet, onSave, onCancel }) {
  const [form, setForm] = useState({ ...snippet })
  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState({})

  function set(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  function addTag(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const tag = tagInput.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      if (tag && !form.tags.includes(tag) && form.tags.length < 10) {
        set('tags', [...form.tags, tag])
      }
      setTagInput('')
    }
  }

  function removeTag(tag) {
    set('tags', form.tags.filter(t => t !== tag))
  }

  function validate() {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.code.trim()) e.code = 'Code cannot be empty'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSave() {
    if (validate()) onSave(form)
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex-none flex items-center justify-between px-5 py-3 border-b border-white/[0.07] bg-[#13161e]">
        <p className="text-sm font-semibold text-slate-200">
          {snippet.title ? `Editing — ${snippet.title}` : 'New snippet'}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-white/[0.05] hover:text-slate-300 transition-colors"
          >
            <X size={13} />
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors font-medium"
          >
            <Save size={13} />
            Save snippet
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
        {/* Title + Language */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_210px] gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              className={`${inputCls} h-9`}
              placeholder="e.g. Debounce hook"
              value={form.title}
              onChange={e => set('title', e.target.value)}
            />
            {errors.title && <p className="text-[11px] text-red-400">{errors.title}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
              Language
            </label>
            <LangPicker value={form.language} onChange={v => set('language', v)} />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
            Description
          </label>
          <input
            className={`${inputCls} h-9`}
            placeholder="What does this snippet do?"
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />
        </div>

        {/* Tags */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5 min-h-[38px] bg-white/[0.04] border border-white/[0.08] rounded-lg px-2.5 py-2 focus-within:border-violet-500/40 transition">
            {form.tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-600/20 border border-violet-500/25 text-violet-300 text-[11px]"
              >
                #{tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:text-white transition-colors ml-0.5"
                >
                  <X size={9} />
                </button>
              </span>
            ))}
            <input
              className="flex-1 min-w-[120px] bg-transparent text-xs text-slate-300 placeholder:text-slate-700 outline-none"
              placeholder={form.tags.length === 0 ? 'Add tags — press Enter or comma to confirm' : ''}
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={addTag}
            />
          </div>
        </div>

        {/* Code */}
        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
            Code <span className="text-red-500">*</span>
          </label>
          <textarea
            className="flex-1 min-h-[320px] bg-[#0d1017] border border-white/[0.07] rounded-xl px-4 py-3 text-[13px] font-mono text-slate-200 placeholder:text-slate-700 focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/10 transition resize-none outline-none leading-relaxed"
            placeholder="Paste or write your code here…"
            value={form.code}
            onChange={e => set('code', e.target.value)}
            spellCheck={false}
          />
          {errors.code && <p className="text-[11px] text-red-400 mt-1">{errors.code}</p>}
        </div>
      </div>
    </div>
  )
}
