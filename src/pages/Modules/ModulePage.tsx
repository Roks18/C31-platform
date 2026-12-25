import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  MessageCircle, Users,
  Search, GraduationCap, ArrowUpRight,
  Bookmark, Clock3, FolderOpen
} from 'lucide-react'
import { supabase } from '../../lib/supabase'

type ContentItem = Record<string, unknown>

const pages: Record<string, {
  title: string
  eyebrow: string
  description: string
  tables: string[]
}> = {
  '/apprendre': {
    title: 'Apprendre',
    eyebrow: 'Parcours pÃ©dagogiques',
    description: 'Des cours structurÃ©s pour progresser Ã©tape par Ã©tape.',
    tables: ['learning_courses'],
  },
  '/bibliotheque': {
    title: 'BibliothÃ¨que',
    eyebrow: 'Ressources partagÃ©es',
    description: 'Livres, documents, vidÃ©os et ressources pour apprendre.',
    tables: ['library_items'],
  },
  '/explorer': {
    title: 'Explorer',
    eyebrow: 'Glossaire et outils',
    description: 'DÃ©couvre les notions, acronymes et outils informatiques.',
    tables: ['glossary_terms', 'tools'],
  },
  '/comprendre': {
    title: 'Comprendre',
    eyebrow: 'Guides et explications',
    description: 'Approfondis les concepts techniques avec des explications accessibles.',
    tables: ['guides'],
  },
  '/entraide': {
    title: 'Entraide',
    eyebrow: 'CommunautÃ© C31',
    description: 'Retrouve les espaces de discussion de la promotion.',
    tables: [],
  },
  '/contributions': {
    title: 'Contributions',
    eyebrow: 'Partage de connaissances',
    description: 'DÃ©couvre et partage les connaissances des Ã©tudiants.',
    tables: ['contributions'],
  },
  '/mon-espace': {
    title: 'Mon espace',
    eyebrow: 'Espace personnel',
    description: 'Retrouve tes favoris, ton historique et ta progression.',
    tables: [],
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

  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('status', 'published')

  if (error) throw error

  return (data ?? []) as ContentItem[]
}

function ModulePage() {
  const location = useLocation()
  const page = pages[location.pathname]

  const [items, setItems] = useState<ContentItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadContent() {
      setLoading(true)
      setError('')
      setItems([])

      if (!page || page.tables.length === 0) {
        setLoading(false)
        return
      }

      if (!supabase) {
        setError('La connexion Ã  la base de donnÃ©es nâ€™est pas configurÃ©e.')
        setLoading(false)
        return
      }

      try {
        const results = await Promise.all(
          page.tables.map(table => loadPublished(table))
        )

        if (!cancelled) {
          setItems(results.flat())
        }
      } catch {
        if (!cancelled) {
          setError('Impossible de charger les contenus. RÃ©essaie plus tard.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadContent()

    return () => {
      cancelled = true
    }
  }, [location.pathname])

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return items

    return items.filter(item => {
      const searchable = [
        getText(item, ['title', 'name']),
        getText(item, ['description', 'summary', 'content']),
        getText(item, ['category', 'type']),
      ].join(' ').toLowerCase()

      return searchable.includes(query)
    })
  }, [items, search])

  if (!page) return null

  const emptyMessages: Record<string, string> = {
    '/apprendre': 'Les premiers parcours pÃ©dagogiques seront bientÃ´t disponibles.',
    '/bibliotheque': 'Les premiÃ¨res ressources seront bientÃ´t ajoutÃ©es.',
    '/explorer': 'Le glossaire et les outils seront bientÃ´t disponibles.',
    '/comprendre': 'Les premiers guides seront bientÃ´t publiÃ©s.',
    '/contributions': 'Aucune contribution publiÃ©e pour le moment.',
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

      {page.tables.length > 0 && (
        <div className="mt-9">
          <div className="relative max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Rechercher dans cet espace..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Chargement des contenus...
        </div>
      )}

      {!loading && error && (
        <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && page.tables.length > 0 && filteredItems.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <FolderOpen className="mx-auto text-slate-400" size={30} />
          <h2 className="mt-4 font-semibold text-slate-900">
            {search ? 'Aucun rÃ©sultat' : 'Espace en prÃ©paration'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {search
              ? 'Aucun contenu ne correspond Ã  ta recherche.'
              : emptyMessages[location.pathname] ?? 'Aucun contenu publiÃ© pour le moment.'}
          </p>
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => {
            const title = getText(item, ['title', 'name']) || 'Sans titre'
            const description = getText(item, ['description', 'summary'])
            const category = getText(item, ['category', 'type'])
            const url = getText(item, ['url', 'external_url', 'source_url'])
            const id = getText(item, ['id', 'slug']) || `${title}-${index}`
            const isExternal = /^https?:\/\//i.test(url)

            return (
              <article
                key={id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
              >
                {category && (
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {category}
                  </span>
                )}

                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {title}
                </h2>

                {description && (
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                    {description}
                  </p>
                )}

                {isExternal && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    Consulter <ArrowUpRight size={16} />
                  </a>
                )}
              </article>
            )
          })}
        </div>
      )}

      {location.pathname === '/entraide' && (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <MessageCircle className="text-indigo-600" size={25} />
            <h2 className="mt-4 text-xl font-bold">Discord de la promotion</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Les liens vers les espaces Discord seront ajoutÃ©s ici.
            </p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <Users className="text-indigo-600" size={25} />
            <h2 className="mt-4 text-xl font-bold">Bien sâ€™entraider</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Partager ses idÃ©es, expliquer son raisonnement et progresser ensemble.
            </p>
          </section>
        </div>
      )}

      {location.pathname === '/mon-espace' && (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <Bookmark className="text-indigo-600" size={25} />
            <h2 className="mt-4 text-xl font-bold">Mes favoris</h2>
            <p className="mt-2 text-sm text-slate-500">
              Tes contenus enregistrÃ©s seront regroupÃ©s ici.
            </p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <Clock3 className="text-indigo-600" size={25} />
            <h2 className="mt-4 text-xl font-bold">Ma progression</h2>
            <p className="mt-2 text-sm text-slate-500">
              Ton suivi personnel sera disponible avec un compte.
            </p>
          </section>
        </div>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/programme"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <GraduationCap size={17} /> Programme Holberton
        </Link>
        <Link
          to="/"
          className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          Accueil
        </Link>
      </div>
    </main>
  )
}

export default ModulePage


