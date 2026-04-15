import { useState, useMemo, useRef, Component } from 'react'
import { Code2, Plus, Download, Upload, Search, X } from 'lucide-react'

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
import { useSnippets } from './hooks/useSnippets'
import SnippetList from './components/SnippetList'
import SnippetEditor from './components/SnippetEditor'
import SnippetDetail from './components/SnippetDetail'
import { exportJSON, importJSON } from './utils/db'
import { LANGUAGES } from './utils/languages'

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
  const importRef = useRef()

  const allTags = useMemo(() => {
    const set = new Set()
    snippets.forEach(s => s.tags.forEach(t => set.add(t)))
    return [...set].sort()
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

  const activePane = editing
    ? 'editor'
    : selected
    ? 'detail'
    : 'empty'

  return (
    <ErrorBoundary>
    <div className="h-screen flex flex-col bg-[#0f1117] text-slate-200 overflow-hidden">
      {/* Header */}
      <header className="flex-none bg-[#161b22] border-b border-white/10 px-5 h-13 flex items-center justify-between" style={{ height: '52px' }}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Code2 size={17} className="text-violet-400" />
            <span className="font-semibold text-sm tracking-tight text-white">SnipVault</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-white/10">
            <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">DS</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200 leading-none">DevStack Agency</p>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">Software &amp; Dev Tools</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <button
            onClick={() => importRef.current.click()}
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-400 rounded-lg hover:bg-white/5 hover:text-slate-200 transition-colors"
          >
            <Upload size={13} />
            Import
          </button>
          <button
            onClick={() => exportJSON(snippets)}
            disabled={snippets.length === 0}
            className="flex items-center gap-1.5 px-3 h-8 text-xs text-slate-400 rounded-lg hover:bg-white/5 hover:text-slate-200 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Download size={13} />
            Export
          </button>
          <button
            onClick={() => { setEditing(newSnippet()); setSelected(null) }}
            className="flex items-center gap-1.5 px-3 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
          >
            <Plus size={13} />
            New snippet
          </button>
        </div>
      </header>

      {importError && (
        <div className="flex-none bg-red-900/40 border-b border-red-500/30 px-5 py-2 flex items-center justify-between">
          <p className="text-xs text-red-400">{importError}</p>
          <button onClick={() => setImportError('')}>
            <X size={14} className="text-red-400 hover:text-red-300" />
          </button>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 flex-none flex flex-col border-r border-white/10 bg-[#0d1117] overflow-hidden">
          {/* Search */}
          <div className="flex-none p-3 border-b border-white/10">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search snippets…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-8 pl-8 pr-3 text-xs bg-white/5 border border-white/10 rounded-lg text-slate-200 placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="flex-none p-3 border-b border-white/10 flex flex-col gap-2">
            <select
              value={filterLang}
              onChange={e => setFilterLang(e.target.value)}
              className="w-full h-8 px-2 text-xs bg-white/5 border border-white/10 rounded-lg text-slate-300 focus:border-violet-500/50 outline-none"
            >
              <option value="all">All languages</option>
              {LANGUAGES.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>

            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setFilterTag(prev => (prev === tag ? '' : tag))}
                    className={`px-2 py-0.5 rounded text-[11px] border transition-colors ${
                      filterTag === tag
                        ? 'bg-violet-600/40 border-violet-500/60 text-violet-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Count */}
          <div className="flex-none px-3 py-2">
            <p className="text-[11px] text-slate-600">
              {loading ? 'Loading…' : `${filtered.length} of ${snippets.length} snippet${snippets.length !== 1 ? 's' : ''}`}
            </p>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            <SnippetList
              snippets={filtered}
              selectedId={selected?.id ?? editing?.id}
              onSelect={s => { setSelected(s); setEditing(null) }}
              loading={loading}
            />
          </div>
        </aside>

        {/* Main pane */}
        <main className="flex-1 overflow-hidden">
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
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-12 h-12 rounded-xl bg-violet-600/20 flex items-center justify-center">
                <Code2 size={22} className="text-violet-400" />
              </div>
              <p className="text-sm font-medium text-slate-400">No snippet selected</p>
              <p className="text-xs text-slate-600 max-w-[200px]">
                Select a snippet from the sidebar or create a new one.
              </p>
              <button
                onClick={() => setEditing(newSnippet())}
                className="mt-1 flex items-center gap-1.5 px-4 h-8 text-xs bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
              >
                <Plus size={13} />
                New snippet
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="flex-none border-t border-white/10 bg-[#161b22]" style={{ height: '40px' }}>
        <div className="h-full max-w-full px-5 flex items-center justify-between">
          <p className="text-[11px] text-slate-600">
            Built for <span className="text-slate-500 font-medium">DevStack Agency</span> · Personal code snippet manager
          </p>
          <p className="text-[11px] text-slate-600">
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
