import { useEffect, useMemo, useState } from 'react'
import { BookOpen, FolderOpen, ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

type Category = {
  id: string
  source_order: number
  name_original: string
}

type Project = {
  id: string
  holberton_id: number
  category_id: string | null
title_original: string
  source_url: string | null
  recovery_status: string
}

type TaskSummary = {
  project_holberton_id: number
  recovery_status: string
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    html_available: 'Contenu récupéré',
    metadata_only: 'Informations uniquement',
    unknown: 'État à vérifier',
  }

  return labels[status] ?? status.replaceAll('_', ' ')
}

function ProgrammePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [tasks, setTasks] = useState<TaskSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('id')

  useEffect(() => {
    let cancelled = false

    async function loadProgramme() {
      if (!supabase) {
        setError('Supabase n’est pas configuré. Vérifie le fichier .env.')
        setLoading(false)
        return
      }

      const [categoryResult, projectResult, taskResult] = await Promise.all([
        supabase
          .from('categories')
          .select('id, source_order, name_original')
          .order('source_order'),
        supabase
          .from('projects')
          .select('id, holberton_id, category_id, title_original, source_url, recovery_status')
          .order('holberton_id'),
        supabase
          .from('tasks')
          .select('project_holberton_id, recovery_status'),
      ])

      if (cancelled) return

      if (categoryResult.error || projectResult.error || taskResult.error) {
        setError(
          categoryResult.error?.message ||
          projectResult.error?.message ||
          taskResult.error?.message ||
          'Impossible de charger le programme.'
        )
        setLoading(false)
        return
      }

      setCategories(categoryResult.data ?? [])
      setProjects(projectResult.data ?? [])
      setTasks(taskResult.data ?? [])
      setLoading(false)
    }

    loadProgramme()

    return () => {
      cancelled = true
    }
  }, [])

  const taskCounts = useMemo(() => {
    return tasks.reduce<Record<number, number>>((counts, task) => {
      counts[task.project_holberton_id] =
        (counts[task.project_holberton_id] ?? 0) + 1
      return counts
    }, {})
  }, [tasks])

  const availableTasks = tasks.filter(
    task => task.recovery_status === 'html_available'
  )

  const statuses = [...new Set(projects.map(project => project.recovery_status))]

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase()

    const result = projects.filter(project => {
      const matchesSearch =
        !query ||
        project.title_original.toLowerCase().includes(query) ||
        String(project.holberton_id).includes(query)

      const matchesStatus =
        statusFilter === 'all' || project.recovery_status === statusFilter

      return matchesSearch && matchesStatus
    })

    return result.sort((a, b) => {
      if (sortOrder === 'title') {
        return a.title_original.localeCompare(b.title_original)
      }

      if (sortOrder === 'id-desc') {
        return b.holberton_id - a.holberton_id
      }

      return a.holberton_id - b.holberton_id
    })
  }, [projects, search, statusFilter, sortOrder])

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          ← Accueil
        </Link>

        <div className="mt-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
            Catalogue original
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">
            Programme Holberton
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            Retrouve les catégories, projets et tâches récupérés depuis
            l’intranet. Les contenus originaux sont conservés.
          </p>
        </div>

        {loading ? (
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">
            Chargement du programme...
          </div>
        ) : error ? (
          <div className="mt-12 rounded-2xl border border-red-200 bg-white p-8 text-red-700">
            <h2 className="font-bold">Erreur de chargement</h2>
            <p className="mt-2 text-sm">{error}</p>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-3xl font-bold tabular-nums">{projects.length}</p>
                <p className="mt-1 text-sm text-slate-500">Projets référencés</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-3xl font-bold tabular-nums">{tasks.length}</p>
                <p className="mt-1 text-sm text-slate-500">Tâches référencées</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-3xl font-bold tabular-nums">{availableTasks.length}</p>
                <p className="mt-1 text-sm text-slate-500">Tâches avec HTML récupéré</p>
              </div>
            </div>

            <section className="mt-14">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-950">
                  Catégories originales
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Les catégories sont conservées dans leur ordre d’origine.
                  Les associations avec les projets restent à vérifier.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {categories.map(category => (
                  <div
                    key={category.id}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <FolderOpen size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400">
                        CATÉGORIE {category.source_order}
                      </p>
                      <h3 className="mt-1 font-semibold text-slate-900">
                        {category.name_original}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-14">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-950">
                  Projets récupérés
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Recherche et filtres dans le catalogue original.
                </p>
              </div>

              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_220px_200px]">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Rechercher un projet ou un identifiant..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="relative">
                  <SlidersHorizontal
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={statusFilter}
                    onChange={event => setStatusFilter(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-sm"
                  >
                    <option value="all">Tous les états</option>
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <select
                  value={sortOrder}
                  onChange={event => setSortOrder(event.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"
                >
                  <option value="id">Identifiant croissant</option>
                  <option value="id-desc">Identifiant décroissant</option>
                  <option value="title">Ordre alphabétique</option>
                </select>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">
                  {filteredProjects.length} projet(s) affiché(s) sur {projects.length}
                </p>
                {(search || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('')
                      setStatusFilter('all')
                    }}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Réinitialiser les filtres
                  </button>
                )}
              </div>

              {filteredProjects.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Search className="mx-auto text-slate-400" size={28} />
                  <h3 className="mt-3 font-semibold text-slate-900">
                    Aucun projet trouvé
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Modifie ta recherche ou tes filtres.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {filteredProjects.map(project => (
                    <Link
                      key={project.id}
                      to={`/programme/projet/${project.holberton_id}`}
                      className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                          <BookOpen size={22} />
                        </div>
                        <ArrowUpRight
                          size={19}
                          className="text-slate-400 transition group-hover:text-indigo-600"
                        />
                      </div>

                      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Projet Holberton #{project.holberton_id} · {categories.find(category => category.id === project.category_id)?.name_original ?? 'Catégorie non attribuée'}
                      </p>

                      <h3 className="mt-2 font-bold leading-6 text-slate-900">
                        {project.title_original}
                      </h3>

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
                          {taskCounts[project.holberton_id] ?? 0} tâche(s)
                        </span>
                        <span className="rounded-full bg-indigo-50 px-3 py-1 font-medium text-indigo-700">
                          {statusLabel(project.recovery_status)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default ProgrammePage


