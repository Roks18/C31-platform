import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import {
  Search, ArrowUpRight, FolderOpen, BookOpen,
  MessageCircle, Users, Send, Library, Wrench,
  GraduationCap, FileText, Video, ExternalLink,
  X, BookMarked, Clock, CheckCircle2, XCircle
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

type ContentItem = Record<string, unknown>

const pages: Record<string, {
  title: string
  eyebrow: string
  description: string
  tables: string[]
}> = {
  '/bibliotheque': {
    title: 'Bibliothèque',
    eyebrow: 'Ressources partagées',
    description: 'Des livres, documentations, cours et supports pour approfondir tes connaissances.',
    tables: ['library_items'],
  },
  '/explorer': {
    title: 'Explorer',
    eyebrow: 'Glossaire et outils',
    description: 'Explore les notions informatiques et découvre les outils utiles à ta progression.',
    tables: ['glossary_terms', 'tools'],
  },
  '/comprendre': {
    title: 'Comprendre',
    eyebrow: 'Guides et explications',
    description: 'Des explications structurées pour comprendre les concepts techniques.',
    tables: ['guides'],
  },
  '/entraide': {
    title: 'Entraide',
    eyebrow: 'Communauté C31',
    description: 'Retrouve les espaces de discussion et d’entraide de la promotion.',
    tables: [],
  },
  '/contributions': {
    title: 'Contributions',
    eyebrow: 'Partage de connaissances',
    description: 'Découvre et partage les connaissances des étudiants.',
    tables: ['contributions'],
  },
}

function getText(item: ContentItem, fields: string[]): string {
  for (const field of fields) {
    const value = item[field]
    if (typeof value === 'string' && value.trim()) return value
  }
  return ''
}

async function loadPublished(table: string): Promise<ContentItem[]> {
  if (!supabase) return []

  const status = table === 'contributions' ? 'approved' : 'published'
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('status', status)

  if (error) throw error
  return (data ?? []) as ContentItem[]
}

function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <div className="relative max-w-xl">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
      <input
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <FolderOpen className="mx-auto text-slate-400" size={30} />
      <p className="mt-4 text-sm text-slate-500">{message}</p>
    </div>
  )
}

function ModulePage() {
  const { pathname } = useLocation()

  // La clé remet la page à zéro quand on change de rubrique.
  return <ModuleContent key={pathname} />
}

function ModuleContent() {
  const location = useLocation()
  const page = pages[location.pathname]
  const { user } = useAuth()

  const [libraryItems, setLibraryItems] = useState<ContentItem[]>([])
  const [glossaryItems, setGlossaryItems] = useState<ContentItem[]>([])
  const [toolItems, setToolItems] = useState<ContentItem[]>([])
  const [guideItems, setGuideItems] = useState<ContentItem[]>([])
  const [contributionItems, setContributionItems] = useState<ContentItem[]>([])

  const [search, setSearch] = useState('')
  const [glossarySearch, setGlossarySearch] = useState('')
  const [toolSearch, setToolSearch] = useState('')
  const [libraryType, setLibraryType] = useState('all')
  const [selectedGuide, setSelectedGuide] = useState<ContentItem | null>(null)
  const [selectedTerm, setSelectedTerm] = useState<ContentItem | null>(null)

  const [loading, setLoading] = useState(() => Boolean(supabase && page?.tables.length))
  const [error, setError] = useState(() =>
    !supabase && page?.tables.length ? 'La connexion à la base de données n’est pas configurée.' : '',
  )
  const [mine, setMine] = useState<{
    userId: string
    version: number
    items: ContentItem[]
    error: string
  } | null>(null)
  const [mineVersion, setMineVersion] = useState(0)

  const userId = user?.id
  const ownContributions = mine && mine.userId === userId ? mine.items : []
  const ownContributionsLoading = Boolean(
    supabase && userId && location.pathname === '/contributions' &&
    (mine?.userId !== userId || mine?.version !== mineVersion),
  )
  const ownContributionsError = ownContributionsLoading ? '' : mine?.error ?? ''

  const [contributionType, setContributionType] = useState('fiche')
  const [contributionTitle, setContributionTitle] = useState('')
  const [contributionContent, setContributionContent] = useState('')
  const [sending, setSending] = useState(false)
  const [formMessage, setFormMessage] = useState('')
  const [formError, setFormError] = useState('')

  function refreshOwnContributions() {
    setMineVersion(current => current + 1)
  }

  useEffect(() => {
    const tables = page?.tables ?? []
    if (!supabase || tables.length === 0) return

    let cancelled = false

    Promise.all(tables.map(table => loadPublished(table)))
      .then(results => {
        if (cancelled) return

        tables.forEach((table, index) => {
          const data = results[index]

          if (table === 'library_items') setLibraryItems(data)
          if (table === 'glossary_terms') setGlossaryItems(data)
          if (table === 'tools') setToolItems(data)
          if (table === 'guides') setGuideItems(data)
          if (table === 'contributions') setContributionItems(data)
        })
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Impossible de charger les contenus.')
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page])

  useEffect(() => {
    if (location.pathname !== '/contributions' || !userId || !supabase) return

    let cancelled = false

    supabase
      .from('contributions')
      .select('id, title, contribution_type, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (cancelled) return

        setMine(previous => ({
          userId,
          version: mineVersion,
          items: queryError
            ? previous?.userId === userId ? previous.items : []
            : (data ?? []) as ContentItem[],
          error: queryError ? 'Impossible de charger tes propositions : ' + queryError.message : '',
        }))
      })

    return () => {
      cancelled = true
    }
  }, [location.pathname, userId, mineVersion])

  const filteredLibrary = useMemo(() => {
    const query = search.trim().toLowerCase()

    return libraryItems.filter(item => {
      const type = getText(item, ['item_type', 'type']).toLowerCase()
      const matchesType = libraryType === 'all' || type === libraryType

      const text = [
        getText(item, ['title', 'name']),
        getText(item, ['description', 'summary']),
        getText(item, ['category']),
      ].join(' ').toLowerCase()

      return matchesType && (!query || text.includes(query))
    })
  }, [libraryItems, search, libraryType])

  const filteredGlossary = useMemo(() => {
    const query = glossarySearch.trim().toLowerCase()

    return glossaryItems.filter(item => {
      const text = [
        getText(item, ['term', 'title']),
        getText(item, ['definition', 'description']),
        getText(item, ['category']),
      ].join(' ').toLowerCase()

      return !query || text.includes(query)
    })
  }, [glossaryItems, glossarySearch])

  const filteredTools = useMemo(() => {
    const query = toolSearch.trim().toLowerCase()

    return toolItems.filter(item => {
      const text = [
        getText(item, ['name', 'title']),
        getText(item, ['description']),
        getText(item, ['tool_type']),
      ].join(' ').toLowerCase()

      return !query || text.includes(query)
    })
  }, [toolItems, toolSearch])

  const filteredGuides = useMemo(() => {
    const query = search.trim().toLowerCase()

    return guideItems.filter(item => {
      const text = [
        getText(item, ['title']),
        getText(item, ['description']),
        getText(item, ['category']),
      ].join(' ').toLowerCase()

      return !query || text.includes(query)
    })
  }, [guideItems, search])

  async function submitContribution(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormMessage('')
    setFormError('')

    if (!supabase || !user) {
      setFormError('Connecte-toi pour proposer une contribution.')
      return
    }

    if (contributionTitle.trim().length < 3 || contributionContent.trim().length < 10) {
      setFormError('Le titre doit contenir au moins 3 caractères et le contenu au moins 10.')
      return
    }

    setSending(true)

    const { error: insertError } = await supabase
      .from('contributions')
      .insert({
        user_id: user.id,
        contribution_type: contributionType,
        title: contributionTitle.trim(),
        content: contributionContent.trim(),
        status: 'pending',
      })

    if (insertError) {
      setFormError(insertError.message)
    } else {
      setFormMessage('Ta proposition a été envoyée. Elle sera visible après validation.')
      setContributionTitle('')
      setContributionContent('')
      setContributionType('fiche')
      refreshOwnContributions()
    }

    setSending(false)
  }

  if (!page) return null

  const resourceTypes = [
    { value: 'all', label: 'Tout', icon: Library },
    { value: 'book', label: 'Livres', icon: BookMarked },
    { value: 'documentation', label: 'Documentations', icon: FileText },
    { value: 'course', label: 'Cours', icon: GraduationCap },
    { value: 'video', label: 'Vidéos', icon: Video },
  ]

  function contributionStatus(status: string) {
    if (status === 'approved') {
      return {
        label: 'Acceptée',
        icon: CheckCircle2,
        className: 'bg-green-50 text-green-700',
      }
    }

    if (status === 'rejected') {
      return {
        label: 'Refusée',
        icon: XCircle,
        className: 'bg-red-50 text-red-700',
      }
    }

    return {
      label: 'En attente',
      icon: Clock,
      className: 'bg-amber-50 text-amber-700',
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
          {page.eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">
          {page.title}
        </h1>
        <p className="mt-4 text-lg leading-8 text-slate-600">
          {page.description}
        </p>
      </div>

      {loading && (
        <div className="mt-10 rounded-2xl border bg-white p-8 text-sm text-slate-500">
          Chargement des contenus...
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && location.pathname === '/bibliotheque' && (
        <section className="mt-9 space-y-7">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Rechercher un livre, un cours, une documentation..."
          />

          <div className="flex flex-wrap gap-2">
            {resourceTypes.map(type => {
              const Icon = type.icon

              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setLibraryType(type.value)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                    libraryType === type.value
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  <Icon size={16} />
                  {type.label}
                </button>
              )
            })}
          </div>

          <p className="text-sm text-slate-500">
            {filteredLibrary.length} ressource(s)
          </p>

          {filteredLibrary.length === 0 ? (
            <EmptyState message="Aucune ressource ne correspond à ces critères." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLibrary.map((item, index) => {
                const title = getText(item, ['title', 'name']) || 'Ressource sans titre'
                const description = getText(item, ['description', 'summary'])
                const type = getText(item, ['item_type', 'type'])
                const url = getText(item, ['url', 'external_url', 'source_url'])
                const category = getText(item, ['category'])
                const id = getText(item, ['id']) || `${title}-${index}`

                return (
                  <article key={id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-200 hover:shadow-lg">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                        {type || 'Ressource'}
                      </span>
                      {category && (
                        <span className="text-xs text-slate-400">{category}</span>
                      )}
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                      {description || 'Aucune description disponible.'}
                    </p>
                    {url && /^https?:\/\//i.test(url) && (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900">
                        Consulter la ressource <ExternalLink size={16} />
                      </a>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {!loading && !error && location.pathname === '/explorer' && (
        <section className="mt-10 space-y-12">
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-950">Glossaire</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Les notions et acronymes à connaître.
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
                {glossaryItems.length} notions
              </span>
            </div>

            <SearchField
              value={glossarySearch}
              onChange={setGlossarySearch}
              placeholder="Rechercher un terme ou une définition..."
            />

            {filteredGlossary.length === 0 ? (
              <div className="mt-5">
                <EmptyState message="Aucun terme ne correspond à ta recherche." />
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGlossary.map((item, index) => {
                  const term = getText(item, ['term', 'title']) || 'Terme sans nom'
                  const definition = getText(item, ['definition', 'description'])
                  const category = getText(item, ['category'])
                  const id = getText(item, ['id']) || `${term}-${index}`

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedTerm(item)}
                      className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-indigo-300 hover:shadow-md"
                    >
                      {category && (
                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                          {category}
                        </span>
                      )}
                      <h3 className="mt-2 text-lg font-bold text-slate-900">{term}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                        {definition}
                      </p>
                      <span className="mt-4 inline-block text-sm font-semibold text-indigo-700">
                        Voir la définition →
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-950">Boîte à outils</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Des outils pour coder, analyser et apprendre.
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
                {toolItems.length} outils
              </span>
            </div>

            <SearchField
              value={toolSearch}
              onChange={setToolSearch}
              placeholder="Rechercher un outil..."
            />

            {filteredTools.length === 0 ? (
              <div className="mt-5">
                <EmptyState message="Aucun outil ne correspond à ta recherche." />
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTools.map((item, index) => {
                  const name = getText(item, ['name', 'title']) || 'Outil sans nom'
                  const description = getText(item, ['description'])
                  const type = getText(item, ['tool_type'])
                  const url = getText(item, ['url'])
                  const id = getText(item, ['id']) || `${name}-${index}`

                  return (
                    <article key={id} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="flex items-center gap-2 text-indigo-600">
                        <Wrench size={18} />
                        <span className="text-xs font-semibold uppercase tracking-wider">
                          {type || 'Outil'}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">{name}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
                      {url && /^https?:\/\//i.test(url) && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700">
                          Ouvrir l'outil <ArrowUpRight size={16} />
                        </a>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {!loading && !error && location.pathname === '/comprendre' && (
        <section className="mt-9 space-y-6">
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Rechercher un guide..."
          />

          <p className="text-sm text-slate-500">
            {filteredGuides.length} guide(s) disponible(s)
          </p>

          {filteredGuides.length === 0 ? (
            <EmptyState message="Aucun guide ne correspond à ta recherche." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredGuides.map((item, index) => {
                const title = getText(item, ['title']) || 'Guide sans titre'
                const description = getText(item, ['description'])
                const category = getText(item, ['category'])
                const difficulty = getText(item, ['difficulty'])
                const readingTime = Number(item.reading_time) || 0
                const id = getText(item, ['id', 'slug']) || `${title}-${index}`

                return (
                  <article key={id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-200 hover:shadow-lg">
                    <div className="flex flex-wrap items-center gap-2">
                      {category && (
                        <span className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {category}
                        </span>
                      )}
                      {difficulty && (
                        <span className="text-xs text-slate-400">{difficulty}</span>
                      )}
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{description}</p>
                    {readingTime > 0 && (
                      <p className="mt-3 text-xs text-slate-400">{readingTime} min de lecture</p>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedGuide(item)}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                    >
                      <BookOpen size={16} /> Lire le guide
                    </button>
                  </article>
                )
              })}
            </div>
          )}

          {selectedGuide && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-4 md:p-8">
              <article className="mx-auto my-6 max-w-4xl rounded-3xl bg-white shadow-2xl">
                <header className="sticky top-0 flex items-center justify-between gap-4 rounded-t-3xl border-b border-slate-200 bg-white/95 px-6 py-5 backdrop-blur">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      {getText(selectedGuide, ['category']) || 'Guide pédagogique'}
                    </p>
                    <h2 className="mt-1 truncate text-xl font-bold text-slate-950">
                      {getText(selectedGuide, ['title'])}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(null)}
                    className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                    aria-label="Fermer le guide"
                  >
                    <X size={20} />
                  </button>
                </header>

                <div className="px-6 py-8 md:px-10">
                  {getText(selectedGuide, ['description']) && (
                    <p className="mb-8 border-b border-slate-100 pb-6 text-lg leading-7 text-slate-600">
                      {getText(selectedGuide, ['description'])}
                    </p>
                  )}

                  <div className="break-words text-[15px] leading-7 text-slate-700
                    [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-950
                    [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900
                    [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold
                    [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                    [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                    [&_strong]:font-bold [&_strong]:text-slate-900
                    [&_a]:font-medium [&_a]:text-indigo-700 [&_a]:underline
                    [&_blockquote]:my-5 [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:pl-4
                    [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse
                    [&_th]:border [&_th]:bg-slate-100 [&_th]:p-3 [&_th]:text-left
                    [&_td]:border [&_td]:p-3
                    [&_pre]:my-5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-950 [&_pre]:p-5 [&_pre]:text-sm [&_pre]:text-slate-100
                    [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-indigo-800
                    [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeHighlight]}
                      components={{
                        a: ({ ...props }) => (
                          <a {...props} target="_blank" rel="noopener noreferrer" />
                        ),
                      }}
                    >
                      {getText(selectedGuide, ['content']) || 'Le contenu de ce guide est vide.'}
                    </ReactMarkdown>
                  </div>
                </div>
              </article>
            </div>
          )}
        </section>
      )}

      {selectedTerm && location.pathname === '/explorer' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <section className="w-full max-w-xl rounded-2xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  {getText(selectedTerm, ['category']) || 'Glossaire'}
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">
                  {getText(selectedTerm, ['term', 'title'])}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTerm(null)}
                className="rounded-lg border p-2 text-slate-600 hover:bg-slate-50"
                aria-label="Fermer la définition"
              >
                <X size={19} />
              </button>
            </div>
            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {getText(selectedTerm, ['definition', 'description'])}
            </p>
          </section>
        </div>
      )}

      {!loading && !error && location.pathname === '/contributions' && (
        <section className="mt-12 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-950">Contributions étudiantes</h2>
            <p className="mt-2 text-sm text-slate-500">
              Les contenus proposés par la promotion et validés avant publication.
            </p>
          </div>

          {contributionItems.length === 0 ? (
            <EmptyState message="Aucune contribution validée pour le moment." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {contributionItems.map((item, index) => (
                <article key={getText(item, ['id']) || index} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {getText(item, ['contribution_type'])}
                  </p>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {getText(item, ['title'])}
                  </h3>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {getText(item, ['content'])}
                  </p>
                </article>
              ))}
            </div>
          )}

          {user && (
            <section className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Mes propositions</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Suis ici l’avancement de tes contributions. Cette liste est privée.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={refreshOwnContributions}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Actualiser
                </button>
              </div>

              {ownContributionsLoading && (
                <p className="mt-5 text-sm text-slate-500">Chargement de tes propositions...</p>
              )}

              {ownContributionsError && (
                <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {ownContributionsError}
                </p>
              )}

              {!ownContributionsLoading && !ownContributionsError && ownContributions.length === 0 && (
                <p className="mt-5 rounded-xl border border-dashed border-indigo-200 bg-white p-5 text-sm text-slate-500">
                  Tu n’as pas encore envoyé de proposition.
                </p>
              )}

              {ownContributions.length > 0 && (
                <div className="mt-5 space-y-3">
                  {ownContributions.map((item, index) => {
                    const status = contributionStatus(getText(item, ['status']))
                    const StatusIcon = status.icon
                    const createdAt = getText(item, ['created_at'])

                    return (
                      <article
                        key={getText(item, ['id']) || index}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {getText(item, ['title']) || 'Proposition sans titre'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {getText(item, ['contribution_type'])}
                            {createdAt && ` · Envoyée le ${new Date(createdAt).toLocaleDateString('fr-FR')}`}
                          </p>
                        </div>
                        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}>
                          <StatusIcon size={15} />
                          {status.label}
                        </span>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="flex items-center gap-3">
              <BookOpen className="text-indigo-600" size={25} />
              <h2 className="text-xl font-bold text-slate-950">Proposer une contribution</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Partage une fiche, une explication ou une ressource utile à la promotion. Chaque proposition est vérifiée avant publication.
            </p>

            {!user ? (
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                Tu dois être connecté pour proposer un contenu. <Link to="/connexion" className="font-semibold text-indigo-700">Se connecter</Link>
              </p>
            ) : (
              <form onSubmit={submitContribution} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Type de contribution</label>
                  <select value={contributionType} onChange={event => setContributionType(event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3">
                    <option value="fiche">Fiche de révision</option>
                    <option value="explication">Explication</option>
                    <option value="ressource">Ressource</option>
                    <option value="conseil">Conseil / méthode</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Titre</label>
                  <input required minLength={3} maxLength={150} value={contributionTitle} onChange={event => setContributionTitle(event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="Ex. Comprendre les pointeurs en C" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Contenu</label>
                  <textarea required minLength={10} maxLength={12000} rows={7} value={contributionContent} onChange={event => setContributionContent(event.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="Décris ta contribution..." />
                </div>
                {formMessage && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{formMessage}</p>}
                {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
                <button disabled={sending} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  <Send size={16} /> {sending ? 'Envoi...' : 'Envoyer pour validation'}
                </button>
              </form>
            )}
          </section>
        </section>
      )}

      {!loading && !error && location.pathname === '/entraide' && (
        <section className="mt-10 space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-3">
                <MessageCircle className="text-indigo-600" size={25} />
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Serveur de promotion</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-950">Holberton Toulouse</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                Retrouve les étudiants de Holberton Toulouse, échange sur les projets et demande de l’aide à la promotion.
              </p>
              <a
                href="https://discord.gg/49G4NuB87"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Rejoindre le serveur <ExternalLink size={16} />
              </a>
            </article>

            <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7">
              <div className="flex items-center gap-3">
                <Users className="text-indigo-600" size={25} />
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Communauté élargie</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-950">AnciensApprenantsEtSalariésActualAcadémie</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                Échange avec les anciens apprenants et les salariés de l’écosystème Actual Académie.
              </p>
              <a
                href="https://discord.gg/u6rbn7wgU"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Rejoindre le serveur <ExternalLink size={16} />
              </a>
            </article>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <Users className="text-indigo-600" size={25} />
            <h2 className="mt-4 text-xl font-bold">Bien s’entraider</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Partager ses idées, expliquer son raisonnement et progresser ensemble.
              Pense à préciser le projet ou la notion concernée lorsque tu demandes de l’aide.
            </p>
          </section>
        </section>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/programme" className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
          Programme Holberton
        </Link>
        <Link to="/" className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          Accueil
        </Link>
      </div>
    </main>
  )
}

export default ModulePage
