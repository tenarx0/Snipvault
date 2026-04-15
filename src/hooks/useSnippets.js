import { useState, useEffect, useCallback } from 'react'
import { getAllSnippets, saveSnippet, deleteSnippet } from '../utils/db'

export function useSnippets() {
  const [snippets, setSnippets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllSnippets()
      .then(data => {
        setSnippets(data.sort((a, b) => b.createdAt - a.createdAt))
      })
      .finally(() => setLoading(false))
  }, [])

  const addSnippet = useCallback(async snippet => {
    await saveSnippet(snippet)
    setSnippets(prev => [snippet, ...prev])
  }, [])

  const updateSnippet = useCallback(async snippet => {
    await saveSnippet(snippet)
    setSnippets(prev => prev.map(s => (s.id === snippet.id ? snippet : s)))
  }, [])

  const removeSnippet = useCallback(async id => {
    await deleteSnippet(id)
    setSnippets(prev => prev.filter(s => s.id !== id))
  }, [])

  const replaceAll = useCallback(async incoming => {
    for (const s of incoming) {
      await saveSnippet(s)
    }
    const all = await getAllSnippets()
    setSnippets(all.sort((a, b) => b.createdAt - a.createdAt))
  }, [])

  return { snippets, loading, addSnippet, updateSnippet, removeSnippet, replaceAll }
}
