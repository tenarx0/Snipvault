import { useState, useMemo, useRef, Component } from 'react'
import { Code2, Plus, Download, Upload, Search, X, SlidersHorizontal } from 'lucide-react'
import { useSnippets } from './hooks/useSnippets'
import SnippetList from './components/SnippetList'
import SnippetEditor from './components/SnippetEditor'
import SnippetDetail from './components/SnippetDetail'
import { exportJSON, importJSON } from './utils/db'
import { LANGUAGES, LANGUAGE_COLORS } from './utils/languages'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="h-screen flex items-center justify-center bg-[#0f1117] text-slate-400 text-sm px-6 text-center">
          <div>
            <p className="text-base font-semibold text-slate-300 mb-2">Something went wrong</p>
            <p className="text-xs text-slate-600 mb-4">{this.state.error.message}</p>
            <button
              onClick={() => this.setState({ error: null })}
              className="px-4 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function newSnippet() {
  return {
    id: crypto.randomUUID(),
    title: '',
    description: '',
    language: 'javascript',
    code: '',
    tags: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

export default function App() {
  const { snippets, loading, addSnippet, updateSnippet, removeSnippet, replaceAll } = useSnippets()

  const [search, setSearch] = useState('')
  const [filterLang, setFilterLang] = useState('all')
  const [filterTag, setFilterTag] = useState('')
  const [selected, setSelected] = useState(null)
  const [editing, setEditing] = useState(null)
  const [importError, setImportError] = useState('')
  const [showFilters, setShowFilters] = useState(true)
  const importRef = useRef()

  const allTags = useMemo(() => {
    const set = new Set()
    snippets.forEach(s => s.tags.forEach(t => set.add(t)))
    return [...set].sort()
  }, [snippets])

  // Only show languages that actually exist in the user's snippets
  const usedLanguages = useMemo(() => {
    const used = new Set(snippets.map(s => s.language))
    return LANGUAGES.filter(l => used.has(l.value))
  }, [snippets])

  const filtered = useMemo(() => {
    return snippets.filter(s => {
      const q = search.toLowerCase()
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some(t => t.toLowerCase().includes(q)) ||
        s.code.toLowerCase().includes(q)
      const matchLang = filterLang === 'all' || s.language === filterLang
      const matchTag = !filterTag || s.tags.includes(filterTag)
      return matchSearch && matchLang && matchTag
    })
  }, [snippets, search, filterLang, filterTag])

  async function handleSave(snippet) {
    if (snippets.find(s => s.id === snippet.id)) {
      await updateSnippet({ ...snippet, updatedAt: Date.now() })
    } else {
      await addSnippet(snippet)
    }
    setSelected(snippet)
    setEditing(null)
  }

  async function handleDelete(id) {
    await removeSnippet(id)
    if (selected?.id === id) setSelected(null)
    if (editing?.id === id) setEditing(null)
    // If deleted snippet was the active lang filter, reset
    const remaining = snippets.filter(s => s.id !== id)
    const stillHasLang = remaining.some(s => s.language === filterLang)
    if (!stillHasLang) setFilterLang('all')
  }

  async function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    setImportError('')
    try {
      const data = await importJSON(file)
      await replaceAll(data)
    } catch (err) {
      setImportError(err.message)
    }
    e.target.value = ''
  }

  const activePane = editing ? 'editor' : selected ? 'detail' : 'empty'
  const hasActiveFilter = filterLang !== 'all' || filterTag !== ''

  return (
    <ErrorBoundary>
      <div className="h-screen flex flex-col bg-[#0c0e14] text-slate-200 overflow-hidden">

        {/* ── Header ── */}
        <header className="flex-none bg-[#13161e] border-b border-white/[0.07] px-5 flex items-center justify-between" style={{ height: '52px' }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
                <Code2 size={14} className="text-white" />
              </div>
              <span className="font-semibold text-sm tracking-tight text-white">SnipVault</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/[0.07]">
              <div className="w-6 h-6 rounded-md bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                <span className="text-violet-300 text-[10px] font-bold">DS</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300 leading-none">DevStack Agency</p>
                <p className="text-[10px] text-slate-600 leading-none mt-0.5">Software &amp; Dev Tools</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
            <button
              onClick={() => importRef.current.click()}
              className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-white/5 hover:text-slate-300 transition-colors"
            >
              <Upload size={13} />
              Import
            </button>
            <button
              onClick={() => exportJSON(snippets)}
              disabled={snippets.length === 0}
              className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-500 rounded-lg hover:bg-white/5 hover:text-slate-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <Download size={13} />
              Export
            </button>
            <div className="w-px h-4 bg-white/10 mx-1" />
            <button
              onClick={() => { setEditing(newSnippet()); setSelected(null) }}
              className="flex items-center gap-1.5 px-3.5 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors font-medium"
            >
              <Plus size={13} />
              New snippet
            </button>
          </div>
        </header>

        {importError && (
          <div className="flex-none bg-red-950/60 border-b border-red-500/20 px-5 py-2 flex items-center justify-between">
            <p className="text-xs text-red-400">{importError}</p>
            <button onClick={() => setImportError('')}>
              <X size={13} className="text-red-500 hover:text-red-300" />
            </button>
          </div>
        )}

        <div className="flex-1 flex overflow-hidden">

          {/* ── Sidebar ── */}
          <aside className="w-[268px] flex-none flex flex-col border-r border-white/[0.07] bg-[#0c0e14] overflow-hidden">

            {/* Search bar */}
            <div className="flex-none px-3 pt-3 pb-2">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full h-8 pl-7 pr-7 text-xs bg-white/[0.04] border border-white/[0.07] rounded-lg text-slate-200 placeholder:text-slate-600 focus:border-violet-500/40 focus:bg-white/[0.06] outline-none transition"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                  >
                    <X size={11} />
                  </button>
                )}
              </div>
            </div>

            {/* Filter header */}
            {usedLanguages.length > 0 && (
              <div className="flex-none px-3 pb-1">
                <button
                  onClick={() => setShowFilters(p => !p)}
                  className="flex items-center gap-1.5 text-[10px] font-medium text-slate-600 hover:text-slate-400 transition-colors uppercase tracking-wider py-1"
                >
                  <SlidersHorizontal size={10} />
                  Filter by language
                  {hasActiveFilter && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-500" />
                  )}
                </button>

                {showFilters && (
                  <div className="flex flex-col gap-0.5 mt-1 mb-1">
                    {/* All button */}
                    <button
                      onClick={() => setFilterLang('all')}
                      className={`flex items-center gap-2 w-full px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                        filterLang === 'all'
                          ? 'bg-violet-600/20 text-violet-300 font-medium'
                          : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full flex-none transition-colors ${filterLang === 'all' ? 'bg-violet-400' : 'bg-white/10'}`} />
                      All languages
                      <span className="ml-auto text-[10px] text-slate-700">{snippets.length}</span>
                    </button>

                    {/* Per-language buttons */}
                    {usedLanguages.map(l => {
                      const color = LANGUAGE_COLORS[l.value] ?? '#6b7280'
                      const count = snippets.filter(s => s.language === l.value).length
                      const active = filterLang === l.value
                      return (
                        <button
                          key={l.value}
                          onClick={() => setFilterLang(active ? 'all' : l.value)}
                          className={`flex items-center gap-2 w-full px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                            active
                              ? 'bg-white/[0.06] text-slate-200 font-medium'
                              : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-300'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-none"
                            style={{ backgroundColor: color }}
                          />
                          {l.label}
                          <span className="ml-auto text-[10px] text-slate-700">{count}</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Active tag filter */}
                {allTags.length > 0 && (
                  <div className="mt-2 mb-1">
                    <p className="text-[10px] font-medium text-slate-600 uppercase tracking-wider mb-1.5">Tags</p>
                    <div className="flex flex-wrap gap-1">
                      {allTags.map(tag => (
                        <button
                          key={tag}
                          onClick={() => setFilterTag(prev => (prev === tag ? '' : tag))}
                          className={`px-2 py-0.5 rounded-md text-[11px] border transition-colors ${
                            filterTag === tag
                              ? 'bg-violet-600/25 border-violet-500/40 text-violet-300'
                              : 'bg-transparent border-white/10 text-slate-600 hover:border-white/20 hover:text-slate-400'
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="border-t border-white/[0.05] mt-2" />
              </div>
            )}

            {/* Snippet count */}
            <div className="flex-none px-3 py-1.5 flex items-center justify-between">
              <p className="text-[11px] text-slate-700">
                {loading ? 'Loading…' : `${filtered.length} snippet${filtered.length !== 1 ? 's' : ''}${hasActiveFilter ? ' matched' : ''}`}
              </p>
              {hasActiveFilter && (
                <button
                  onClick={() => { setFilterLang('all'); setFilterTag('') }}
                  className="text-[11px] text-violet-500 hover:text-violet-400 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Snippet list */}
            <div className="flex-1 overflow-y-auto">
              <SnippetList
                snippets={filtered}
                selectedId={selected?.id ?? editing?.id}
                onSelect={s => { setSelected(s); setEditing(null) }}
                loading={loading}
              />
            </div>
          </aside>

          {/* ── Main pane ── */}
          <main className="flex-1 overflow-hidden bg-[#0f1117]">
            {activePane === 'editor' && (
              <SnippetEditor
                snippet={editing}
                onSave={handleSave}
                onCancel={() => setEditing(null)}
              />
            )}
            {activePane === 'detail' && (
              <SnippetDetail
                snippet={selected}
                onEdit={() => setEditing({ ...selected })}
                onDelete={handleDelete}
              />
            )}
            {activePane === 'empty' && (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-center px-8">
                <div className="w-14 h-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center">
                  <Code2 size={24} className="text-violet-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300 mb-1">
                    {snippets.length === 0 ? 'Your vault is empty' : 'No snippet selected'}
                  </p>
                  <p className="text-xs text-slate-600 max-w-[200px] leading-relaxed">
                    {snippets.length === 0
                      ? 'Save your first reusable code snippet to get started.'
                      : 'Pick a snippet from the sidebar or create a new one.'}
                  </p>
                </div>
                <button
                  onClick={() => setEditing(newSnippet())}
                  className="flex items-center gap-1.5 px-4 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors font-medium"
                >
                  <Plus size={13} />
                  New snippet
                </button>
              </div>
            )}
          </main>
        </div>

        {/* ── Footer ── */}
        <footer className="flex-none border-t border-white/[0.07] bg-[#13161e]" style={{ height: '38px' }}>
          <div className="h-full px-5 flex items-center justify-between">
            <p className="text-[11px] text-slate-700">
              Built for <span className="text-slate-500 font-medium">DevStack Agency</span> · Personal code snippet manager
            </p>
            <p className="text-[11px] text-slate-700">
              Developed by{' '}
              <a
                href="https://github.com/TENARX0"
                target="_blank"
                rel="noreferrer"
                className="text-violet-500 font-medium hover:text-violet-400 transition-colors"
              >
                @TENARX0
              </a>
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  )
}
