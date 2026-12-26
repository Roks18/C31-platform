import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, BookOpen, GraduationCap, Library, Compass, FileText, Loader2, type LucideIcon } from 'lucide-react'
import { supabase } from '../../lib/supabase'

type SearchResult = {
  id: string
  title: string
  description: string
  category: string
  path: string
}

type SearchRow = {
  id: string
  [key: string]: unknown
}

function field(row: SearchRow, key: string): string {
  const value = row[key]
  return typeof value === 'string' ? value : ''
}

type SearchTable =
  | 'projects'
  | 'tasks'
  | 'resources'
  | 'learning_courses'
  | 'guides'
  | 'library_items'
  | 'glossary_terms'
  | 'tools'
  | 'contributions'

const sources: Array<{
  table: SearchTable
  label: string
  select: string
  fields: string[]
  path: string
  published?: boolean
  approved?: boolean
}> = [
  { table: 'projects', label: 'Programme Holberton', select: 'id,holberton_id,title_original,recovery_status', fields: ['title_original'], path: '/programme' },
  { table: 'tasks', label: 'Tâches Holberton', select: 'id,holberton_id,project_holberton_id,title_original,recovery_status', fields: ['title_original'], path: '/programme' },
  { table: 'resources', label: 'Ressources', select: 'id,resource_type,url_original', fields: ['resource_type', 'url_original'], path: '/bibliotheque' },
  { table: 'learning_courses', label: 'Cours', select: 'id,title,description', fields: ['title', 'description'], path: '/apprendre', published: true },
  { table: 'guides', label: 'Guides', select: 'id,title,description,content,slug', fields: ['title', 'description', 'content'], path: '/comprendre', published: true },
  { table: 'library_items', label: 'Bibliothèque', select: 'id,title,description,item_type', fields: ['title', 'description', 'item_type'], path: '/bibliotheque', published: true },
  { table: 'glossary_terms', label: 'Glossaire', select: 'id,term,definition,category', fields: ['term', 'definition', 'category'], path: '/explorer', published: true },
  { table: 'tools', label: 'Outils', select: 'id,name,description,tool_type', fields: ['name', 'description', 'tool_type'], path: '/explorer', published: true },
  { table: 'contributions', label: 'Contributions étudiantes', select: 'id,title,content,contribution_type', fields: ['title', 'content', 'contribution_type'], path: '/contributions', approved: true },
]

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function updateQuery(value: string) {
    setQuery(value)
    if (value.trim().length < 2) {
      setResults([])
      setLoading(false)
      setError('')
    }
  }

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) return

    let active = true
    const timer = window.setTimeout(async () => {
      if (!supabase) {
        setError('La base de données est indisponible.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const safeTerm = term.replace(/[%_,().]/g, ' ').trim()
      if (!safeTerm) {
        setResults([])
        setLoading(false)
        return
      }

      const loaded = await Promise.all(
        sources.map(async source => {
          const filters = source.fields
            .map(field => `${field}.ilike.%${safeTerm}%`)
            .join(',')

          const baseQuery = supabase!
  .from(source.table)
  .select(source.select)
  .or(filters)
  .limit(20)

const { data, error: requestError } = source.published
  ? await baseQuery.eq('status', 'published')
  : source.approved
    ? await baseQuery.eq('status', 'approved')
    : await baseQuery
          return { source, data: (data ?? []) as unknown as SearchRow[], error: requestError }
        })
      )

      if (!active) return

      const failed = loaded.filter(item => item.error)
      const mapped: SearchResult[] = []

      for (const item of loaded) {
        if (item.error) continue

        for (const row of item.data) {
          const title = field(row, 'title_original') || field(row, 'title') ||
            field(row, 'name') || field(row, 'term') ||
            field(row, 'resource_type') || `Élément ${row.id}`

          const description = field(row, 'description') || field(row, 'definition') ||
            field(row, 'content') || field(row, 'url_original')

          let path = item.source.path

          if (item.source.table === 'projects') {
            path = `/programme/projet/${field(row, 'holberton_id')}`
          } else if (item.source.table === 'tasks') {
            path = field(row, 'project_holberton_id')
              ? `/programme/projet/${field(row, 'project_holberton_id')}`
              : '/programme'
          } else if (item.source.table === 'learning_courses') {
            path = `/apprendre/${row.id}`
          }

          mapped.push({
            id: `${item.source.table}-${row.id}`,
            title,
            description: String(description).replace(/<[^>]*>/g, ' ').slice(0, 240),
            category: item.source.label,
            path,
          })
        }
      }

      if (active) {
        setResults(mapped)
        if (failed.length === sources.length) {
          setError('Impossible de charger les résultats. Vérifie la connexion.')
        } else if (failed.length > 0) {
          setError('Certains contenus sont temporairement indisponibles.')
        }
        setLoading(false)
      }
    }, 350)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  const filtered = useMemo(() => {
    const term = normalize(query.trim())
    if (term.length < 2) return []
    return results
      .filter(item => normalize(`${item.title} ${item.description}`).includes(term))
      .slice(0, 100)
  }, [query, results])

  const icons: Record<string, LucideIcon> = {
    'Programme Holberton': GraduationCap,
    'Tâches Holberton': GraduationCap,
    'Cours': BookOpen,
    'Bibliothèque': Library,
    'Ressources': Library,
    'Guides': FileText,
    'Glossaire': Compass,
    'Outils': Compass,
    'Contributions étudiantes': FileText,
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
          Recherche sur C31
        </p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">
          Trouver un contenu
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Recherche dans le programme Holberton récupéré, les cours,
          les cours, les guides, les ressources, la bibliothèque, le glossaire et les contributions publiées.
        </p>

        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
          <Search size={22} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={event => updateQuery(event.target.value)}
            placeholder="Ex. : Linux, Git, pointeurs, permissions..."
            className="w-full bg-transparent text-base outline-none"
            autoFocus
          />
          {query && (
            <button type="button" onClick={() => updateQuery('')} className="text-sm font-semibold text-indigo-600">
              Effacer
            </button>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <span>
            {loading ? 'Recherche en cours...' : query.trim().length < 2 ? 'Saisis au moins 2 caractères' : `${results.length} résultat(s) trouvés`}
          </span>
          {query.trim().length >= 2 && !loading && <span>{filtered.length} affiché(s)</span>}
        </div>

        {loading && (
          <div className="mt-8 flex items-center gap-3 rounded-xl bg-white p-6 text-slate-600">
            <Loader2 className="animate-spin" size={20} />
            Recherche dans les contenus...
          </div>
        )}

        {error && (
          <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {!loading && query.trim().length < 2 && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Search size={32} className="mx-auto text-slate-400" />
            <h2 className="mt-4 font-semibold text-slate-900">Que recherches-tu ?</h2>
            <p className="mt-2 text-sm text-slate-500">Saisis au moins deux caractères pour lancer la recherche.</p>
          </div>
        )}

        {!loading && query.trim().length >= 2 && filtered.length === 0 && !error && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Search size={30} className="mx-auto text-slate-400" />
            <h2 className="mt-3 font-semibold text-slate-900">Aucun résultat</h2>
            <p className="mt-2 text-sm text-slate-500">Essaie un autre mot-clé ou une formulation plus courte.</p>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {filtered.map(result => {
            const Icon = icons[result.category] || FileText
            return (
              <Link
                key={result.id}
                to={result.path}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon size={21} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{result.category}</span>
                  <h2 className="mt-1 font-bold text-slate-900">{result.title}</h2>
                  {result.description && (
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">{result.description}</p>
                  )}
                </div>
                <span className="self-center text-lg text-slate-400">→</span>
              </Link>
            )
          })}
        </div>
      </div>
    </main>
  )
}

export default SearchPage






