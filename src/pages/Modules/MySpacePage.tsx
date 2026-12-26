import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  Clock3,
  GraduationCap,
  LoaderCircle,
  FileText,
  Send,
  Target,
} from 'lucide-react'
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

type ExerciseSubmission = {
  id: string
  exercise_id: string
  submitted_answer: unknown
  is_correct: boolean | null
  attempted_at: string
  review_status: string
  score: number | null
  feedback: string | null
}

type Contribution = {
  id: string
  title: string
  contribution_type: string
  status: string
  created_at: string
}

type CompetencyProgress = {
  id: string
  competency_id: string
  current_level: number
  updated_at: string
}

type Competency = {
  id: string
  code: string
  domain: string
  title: string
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

const levelLabels: Record<number, string> = {
  0: 'N0 · Non évalué',
  1: 'N1 · Découverte',
  2: 'N2 · Application guidée',
  3: 'N3 · Autonomie',
  4: 'N4 · Maîtrise',
}

const levelColors: Record<number, string> = {
  0: 'bg-slate-100 text-slate-600',
  1: 'bg-blue-100 text-blue-800',
  2: 'bg-cyan-100 text-cyan-800',
  3: 'bg-violet-100 text-violet-800',
  4: 'bg-green-100 text-green-800',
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

function contributionStatus(status: string) {
  if (status === 'approved') return 'Publiée'
  if (status === 'rejected') return 'Refusée'
  return 'En attente de modération'
}

function exerciseStatus(status: string) {
  if (status === 'reviewed') return 'Corrigé'
  if (status === 'returned') return 'À retravailler'
  return 'En attente de correction'
}

export default function MySpacePage() {
  const { user, loading: authLoading } = useAuth()

  const [favorites, setFavorites] = useState<Activity[]>([])
  const [progress, setProgress] = useState<Activity[]>([])
  const [history, setHistory] = useState<Activity[]>([])
  const [submissions, setSubmissions] = useState<ExerciseSubmission[]>([])
  const [contributions, setContributions] = useState<Contribution[]>([])
  const [competencyProgress, setCompetencyProgress] = useState<CompetencyProgress[]>([])
  const [competencies, setCompetencies] = useState<Record<string, Competency>>({})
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
        setSubmissions([])
        setContributions([])
        setCompetencyProgress([])
        setCompetencies({})
        setNames({})
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const [
        favoriteResult,
        progressResult,
        historyResult,
        submissionResult,
        contributionResult,
        competencyProgressResult,
        competenciesResult,
      ] = await Promise.all([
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

        supabase
          .from('learning_exercise_attempts')
          .select('id,exercise_id,submitted_answer,is_correct,attempted_at,review_status,score,feedback')
          .eq('user_id', user.id)
          .order('attempted_at', { ascending: false })
          .limit(20),

        supabase
          .from('contributions')
          .select('id,title,contribution_type,status,created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),

        supabase
          .from('learning_competency_progress')
          .select('id,competency_id,current_level,updated_at')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false }),

        supabase
          .from('learning_competencies')
          .select('id,code,domain,title')
          .eq('status', 'published'),
      ])

      if (cancelled) return

      const errors = [
        favoriteResult.error,
        progressResult.error,
        historyResult.error,
        submissionResult.error,
        contributionResult.error,
        competencyProgressResult.error,
        competenciesResult.error,
      ].filter(Boolean)

      if (errors.length > 0) {
        setError('Certaines données personnelles n’ont pas pu être chargées. Vérifie les autorisations de ton compte.')
      }

      const favoriteRows = favoriteResult.data ?? []
      const progressRows = progressResult.data ?? []
      const historyRows = historyResult.data ?? []

      setFavorites(favoriteRows)
      setProgress(progressRows)
      setHistory(historyRows)
      setSubmissions((submissionResult.data ?? []) as ExerciseSubmission[])
      setContributions((contributionResult.data ?? []) as Contribution[])
      setCompetencyProgress((competencyProgressResult.data ?? []) as CompetencyProgress[])

      const competencyMap: Record<string, Competency> = {}

      for (const item of competenciesResult.data ?? []) {
        competencyMap[item.id] = item as Competency
      }

      setCompetencies(competencyMap)

      const allRows = [...favoriteRows, ...progressRows, ...historyRows]
      const idsByType = new Map<string, Set<string>>()

      for (const row of allRows) {
        if (!idsByType.has(row.target_type)) {
          idsByType.set(row.target_type, new Set())
        }
        idsByType.get(row.target_type)?.add(String(row.target_id))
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
          <p className="mt-1 text-sm text-slate-500">
            Retrouve ici tes apprentissages et tes activités.
          </p>
        </header>

        {error && (
          <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            {error}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Send className="mb-3 text-blue-600" />
            <p className="text-2xl font-bold text-slate-900">
              {contributions.length + submissions.length}
            </p>
            <p className="text-sm text-slate-500">Travaux et contributions</p>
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
                <article
                  key={`${keyOf(item.target_type, item.target_id)}-${index}`}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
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
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Ma progression</h2>

          {progress.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Tu n’as pas encore enregistré de progression.
            </p>
          ) : (
            <div className="space-y-3">
              {progress.map((item, index) => {
                const percentage = Math.min(100, Math.max(0, item.percentage ?? 0))

                return (
                  <article
                    key={`${keyOf(item.target_type, item.target_id)}-${index}`}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{contentTitle(item)}</p>
                      <span className="text-sm text-slate-500">
                        {item.status === 'completed'
                          ? 'Terminé'
                          : item.status === 'in_progress'
                            ? 'En cours'
                            : 'Non commencé'}
                      </span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {percentage}% terminé
                    </p>

                    {item.target_type === 'project' && (
                      <Link
                        to={`/programme/projet/${item.target_id}`}
                        className="mt-3 inline-block text-sm font-medium text-blue-700 hover:underline"
                      >
                        Reprendre le projet →
                      </Link>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <Target className="text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Mes compétences</h2>
              <p className="mt-1 text-sm text-slate-500">
                Niveaux validés à partir de tes exercices et de leurs corrections.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-bold text-slate-900">
                {competencyProgress.length}
              </p>
              <p className="text-sm text-slate-500">Compétences avec une progression</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-bold text-slate-900">
                {competencyProgress.filter(item => item.current_level >= 2).length}
              </p>
              <p className="text-sm text-slate-500">Compétences en application guidée ou plus</p>
            </div>
          </div>

          {competencyProgress.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Aucun niveau de compétence n’est encore enregistré. Tes réussites aux QCM
              et les exercices pratiques corrigés alimenteront cette rubrique.
            </p>
          ) : (
            <div className="space-y-3">
              {competencyProgress.map(item => {
                const competency = competencies[item.competency_id]
                const level = Math.min(4, Math.max(0, item.current_level))

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                          {competency?.domain ?? 'Compétence'}
                          {competency?.code ? ` · ${competency.code}` : ''}
                        </p>
                        <h3 className="mt-1 font-semibold text-slate-900">
                          {competency?.title ?? 'Compétence en cours de chargement'}
                        </h3>
                      </div>

                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        levelColors[level] ?? levelColors[0]
                      }`}>
                        {levelLabels[level] ?? levelLabels[0]}
                      </span>
                    </div>

                    <div className="mt-4 flex gap-1">
                      {[0, 1, 2, 3, 4].map(step => (
                        <div
                          key={step}
                          className={`h-2 flex-1 rounded-full ${
                            step <= level ? 'bg-blue-600' : 'bg-slate-100'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      Mis à jour le {formatDate(item.updated_at)}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Mes travaux envoyés</h2>
            <p className="mt-1 text-sm text-slate-500">
              Retrouve tes réponses et les corrections de l’équipe pédagogique.
            </p>
          </div>

          {submissions.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Tu n’as pas encore envoyé de travail pratique.
            </p>
          ) : (
            <div className="space-y-3">
              {submissions.map(item => (
                <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-900">
                      Exercice · {item.exercise_id}
                    </p>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      item.review_status === 'reviewed'
                        ? 'bg-green-100 text-green-800'
                        : item.review_status === 'returned'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                    }`}>
                      {exerciseStatus(item.review_status)}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Envoyé le {formatDate(item.attempted_at)}
                  </p>

                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium text-blue-700">
                      Voir ma réponse
                    </summary>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-xs">
                      {typeof item.submitted_answer === 'string'
                        ? item.submitted_answer
                        : JSON.stringify(item.submitted_answer, null, 2)}
                    </pre>
                  </details>

                  {item.score !== null && (
                    <p className="mt-3 font-semibold text-slate-900">
                      Note : {item.score}
                    </p>
                  )}

                  {item.feedback && (
                    <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-slate-700">
                      <p className="font-semibold">Retour pédagogique</p>
                      <p className="mt-1 whitespace-pre-wrap">{item.feedback}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Mes contributions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Suis les ressources et les contenus que tu as proposés à la plateforme.
            </p>
          </div>

          {contributions.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
              Tu n’as pas encore proposé de contribution.
            </p>
          ) : (
            <div className="space-y-3">
              {contributions.map(item => (
                <article
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start gap-3">
                    <FileText className="mt-1 shrink-0 text-blue-600" />
                    <div>
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.contribution_type} · {formatDate(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                    item.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : item.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}>
                    {contributionStatus(item.status)}
                  </span>
                </article>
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
                <div
                  key={`${keyOf(item.target_type, item.target_id)}-${item.visited_at}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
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
