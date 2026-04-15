import { useState } from 'react'
import { Save, X } from 'lucide-react'
import { LANGUAGES } from '../utils/languages'

const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-lg px-3 text-sm text-slate-200 placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition outline-none'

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
      {/* Editor header */}
      <div className="flex-none flex items-center justify-between px-5 py-3 border-b border-white/10 bg-[#161b22]">
        <p className="text-sm font-medium text-slate-200">
          {snippet.title ? `Editing: ${snippet.title}` : 'New snippet'}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-400 rounded-lg hover:bg-white/5 transition-colors"
          >
            <X size={13} />
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Save size={13} />
            Save snippet
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        {/* Title + Language */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              className={`${inputClass} h-9`}
              placeholder="e.g. Debounce hook"
              value={form.title}
              onChange={e => set('title', e.target.value)}
            />
            {errors.title && <p className="text-[11px] text-red-400">{errors.title}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
              Language
            </label>
            <select
              className={`${inputClass} h-9`}
              value={form.language}
              onChange={e => set('language', e.target.value)}
            >
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            Description
          </label>
          <input
            className={`${inputClass} h-9`}
            placeholder="What does this snippet do?"
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />
        </div>

        {/* Tags */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5 min-h-[36px] bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 focus-within:border-violet-500/50 transition">
            {form.tags.map(tag => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-violet-600/30 border border-violet-500/30 text-violet-300 text-[11px]"
              >
                #{tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:text-white transition-colors"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
            <input
              className="flex-1 min-w-[100px] bg-transparent text-xs text-slate-300 placeholder:text-slate-700 outline-none"
              placeholder={form.tags.length === 0 ? 'Type a tag and press Enter…' : ''}
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={addTag}
            />
          </div>
          <p className="text-[11px] text-slate-700">Press Enter or comma to add a tag</p>
        </div>

        {/* Code */}
        <div className="flex flex-col gap-1 flex-1">
          <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            Code <span className="text-red-500">*</span>
          </label>
          <textarea
            className="flex-1 min-h-[320px] bg-[#0d1117] border border-white/10 rounded-lg px-4 py-3 text-sm font-mono text-slate-200 placeholder:text-slate-700 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 transition resize-none outline-none leading-relaxed"
            placeholder="Paste your code here…"
            value={form.code}
            onChange={e => set('code', e.target.value)}
            spellCheck={false}
          />
          {errors.code && <p className="text-[11px] text-red-400">{errors.code}</p>}
        </div>
      </div>
    </div>
  )
}
