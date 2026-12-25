import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Clock3, GraduationCap, LoaderCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

type Activity = {
  target_type: string
  target_id: string
  status?: string
  percentage?: number
  visited_at?: string
  created_at?: string
}

type ContentNames = Record<string, string>

const typeLabels: Record<string, string> = {
  project: 'Projet Holberton',
  task: 'Tâche Holberton',
  course: 'Cours',
  section: 'Section de cours',
  guide: 'Guide',
  library: 'Bibliothèque',
  glossary: 'Glossaire',
  tool: 'Outil',
}

function keyOf(type: string, id: string) {
  return `${type}:${id}`
}

function formatDate(value?: string) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function MySpacePage() {
  const { user, loading: authLoading } = useAuth()

  const [favorites, setFavorites] = useState<Activity[]>([])
  const [progress, setProgress] = useState<Activity[]>([])
  const [history, setHistory] = useState<Activity[]>([])
  const [names, setNames] = useState<ContentNames>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (authLoading) return

      if (!user || !supabase) {
        setFavorites([])
        setProgress([])
        setHistory([])
        setNames({})
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const [favoriteResult, progressResult, historyResult] =
        await Promise.all([
          supabase
            .from('favorites')
            .select('target_type,target_id,created_at')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('progress')
            .select('target_type,target_id,status,percentage,updated_at')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false }),
          supabase
            .from('activity_history')
            .select('target_type,target_id,visited_at')
            .eq('user_id', user.id)
            .order('visited_at', { ascending: false })
            .limit(20),
        ])

      if (cancelled) return

      if (favoriteResult.error || progressResult.error || historyResult.error) {
        setError('Impossible de récupérer toutes tes données personnelles.')
        setLoading(false)
        return
      }

      const favoriteRows = favoriteResult.data ?? []
      const progressRows = progressResult.data ?? []
      const historyRows = historyResult.data ?? []

      setFavorites(favoriteRows)
      setProgress(progressRows)
      setHistory(historyRows)

      const allRows = [...favoriteRows, ...progressRows, ...historyRows]
      const idsByType = new Map<string, Set<string>>()

      for (const row of allRows) {
        if (!idsByType.has(row.target_type)) {
          idsByType.set(row.target_type, new Set())
        }
        idsByType.get(row.target_type)?.add(row.target_id)
      }

      const resolved: ContentNames = {}

      async function loadNames(
        type: string,
        table: string,
        idColumn: string,
        titleColumn: string,
      ) {
        const ids = [...(idsByType.get(type) ?? [])]
        if (ids.length === 0) return

        const { data } = await supabase!
          .from(table)
          .select(`${idColumn},${titleColumn}`)
          .in(idColumn, ids)

        for (const item of data ?? []) {
          const record = item as unknown as Record<string, unknown>
          resolved[keyOf(type, String(record[idColumn]))] =
            String(record[titleColumn] ?? '')
        }
      }

      await Promise.all([
        loadNames('project', 'projects', 'holberton_id', 'title_original'),
        loadNames('task', 'tasks', 'holberton_id', 'title_original'),
        loadNames('course', 'learning_courses', 'id', 'title'),
        loadNames('guide', 'guides', 'id', 'title'),
        loadNames('library', 'library_items', 'id', 'title'),
        loadNames('glossary', 'glossary_terms', 'id', 'term'),
        loadNames('tool', 'tools', 'id', 'name'),
      ])

      if (cancelled) return

      setNames(resolved)
      setLoading(false)
    }

    load()

    return () => {
      cancelled = true
    }
  }, [user, authLoading])

  if (authLoading || loading) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center gap-3 text-slate-500">
        <LoaderCircle className="animate-spin" />
        Chargement de ton espace...
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-center">
        <GraduationCap className="mx-auto h-12 w-12 text-blue-600" />
        <h1 className="text-3xl font-bold text-slate-900">Mon espace</h1>
        <p className="text-slate-600">
          Connecte-toi pour retrouver tes favoris, ta progression et ton historique.
        </p>
        <Link
          to="/connexion"
          className="inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Me connecter
        </Link>
      </main>
    )
  }

  function contentTitle(item: Activity) {
    return (
      names[keyOf(item.target_type, item.target_id)] ||
      `${typeLabels[item.target_type] ?? item.target_type} · ${item.target_id}`
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Espace personnel
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Mon espace
          </h1>
          <p className="mt-2 text-slate-600">{user.email}</p>
        </header>

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Bookmark className="mb-3 text-blue-600" />
            <p className="text-2xl font-bold text-slate-900">{favorites.length}</p>
            <p className="text-sm text-slate-500">Favoris</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <GraduationCap className="mb-3 text-blue-600" />
            <p className="text-2xl font-bold text-slate-900">{progress.length}</p>
            <p className="text-sm text-slate-500">Progressions enregistrées</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Clock3 className="mb-3 text-blue-600" />
            <p className="text-2xl font-bold text-slate-900">{history.length}</p>
            <p className="text-sm text-slate-500">Consultations récentes</p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Mes favoris</h2>
          {favorites.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Aucun favori enregistré pour le moment.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {favorites.map((item, index) => (
                <div key={`${keyOf(item.target_type, item.target_id)}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="font-semibold text-slate-900">{contentTitle(item)}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {typeLabels[item.target_type] ?? item.target_type}
                  </p>
                  {item.target_type === 'project' && (
                    <Link
                      to={`/programme/projet/${item.target_id}`}
                      className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline"
                    >
                      Consulter le projet →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Ma progression</h2>
          {progress.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Tu n'as pas encore enregistré de progression.
            </p>
          ) : (
            <div className="space-y-3">
              {progress.map((item, index) => (
                <div key={`${keyOf(item.target_type, item.target_id)}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">{contentTitle(item)}</p>
                    <span className="text-sm text-slate-500">
                      {item.status === 'completed' ? 'Terminé' :
                        item.status === 'in_progress' ? 'En cours' : 'Non commencé'}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${item.percentage ?? 0}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {item.percentage ?? 0}% terminé
                  </p>
                  {item.target_type === 'project' && (
                    <Link
                      to={`/programme/projet/${item.target_id}`}
                      className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline"
                    >
                      Reprendre le projet →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Historique récent</h2>
          {history.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Aucune consultation enregistrée.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {history.map((item, index) => (
                <div key={`${keyOf(item.target_type, item.target_id)}-${item.visited_at}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium text-slate-900">{contentTitle(item)}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {typeLabels[item.target_type] ?? item.target_type}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {formatDate(item.visited_at)}
                  </span>
                  {item.target_type === 'project' && (
                    <Link
                      to={`/programme/projet/${item.target_id}`}
                      className="text-sm font-medium text-blue-700 hover:underline"
                    >
                      Ouvrir →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

