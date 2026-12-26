import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, Library, Brain, Compass, Users, GraduationCap,
  ArrowRight, RefreshCw, ClipboardList
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

const sections = [
  { id: 'cours', title: 'Cours et leçons', description: 'Créer les cours et organiser leurs sections.', table: 'learning_courses', icon: GraduationCap, path: '/administration/cours' },
  { id: 'exercices', title: 'Exercices et évaluations', description: 'Créer les activités, gérer les corrigés et les barèmes.', table: 'learning_exercises', icon: ClipboardList, path: '/administration/exercices' },
  { id: 'competences', title: 'Référentiel de compétences', description: 'Gérer les 65 compétences et leurs critères de réussite.', table: 'learning_competencies', icon: GraduationCap, path: '/administration/competences' },
  { id: 'bibliotheque', title: 'Bibliothèque', description: 'Gérer les livres, PDF, vidéos et ressources.', table: 'library_items', icon: Library },
  { id: 'guides', title: 'Guides et documentation', description: 'Créer les guides et explications pédagogiques.', table: 'guides', icon: BookOpen },
  { id: 'glossaire', title: 'Glossaire', description: 'Gérer les termes et acronymes.', table: 'glossary_terms', icon: Brain },
  { id: 'outils', title: 'Outils', description: 'Gérer les logiciels et outils en ligne.', table: 'tools', icon: Compass },
  { id: 'contributions', title: 'Contributions', description: 'Examiner et modérer les propositions étudiantes.', table: 'contributions', icon: Users },
]

async function fetchCounts() {
  const client = supabase
  if (!client) return null

  return Promise.all(
    sections.map(async section => {
      const { count, error } = await client
        .from(section.table)
        .select('*', { count: 'exact', head: true })

      return { id: section.id, count: count ?? 0, error: error?.message ?? null }
    }),
  )
}

function AdminDashboardPage() {
  const { user, loading: authLoading, isAdmin } = useAuth()
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (authLoading || !isAdmin) return

    let cancelled = false

    fetchCounts().then(results => {
      if (cancelled || !results) return
      setError(results.find(result => result.error)?.error ?? '')
      setCounts(Object.fromEntries(results.map(result => [result.id, result.count])))
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [authLoading, isAdmin, version])

  function refresh() {
    setLoading(Boolean(supabase))
    setVersion(current => current + 1)
  }

  if (authLoading || (isAdmin && loading)) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Chargement de l'administration...</main>
  }

  if (!user || !isAdmin) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-2xl font-bold">Accès réservé</h1>
        <p className="mt-3 text-slate-600">Cette page est réservée aux administrateurs.</p>
        <Link to="/connexion" className="mt-5 inline-block text-indigo-600">Se connecter</Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600">ESPACE ADMINISTRATEUR</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Centre d'administration</h1>
          <p className="mt-2 text-slate-600">Gère les contenus et la vie de la plateforme C31.</p>
        </div>
        <button onClick={refresh} className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold">
          <RefreshCw size={16} /> Actualiser
        </button>
      </header>

      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(section => {
          const Icon = section.icon
          return (
            <Link
              key={section.id}
              to={section.path || `/administration/${section.id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <Icon size={21} />
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  {counts[section.id] ?? 0} éléments
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold">{section.title}</h2>
              <p className="mt-2 min-h-10 text-sm text-slate-600">{section.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                Ouvrir le gestionnaire <ArrowRight size={16} />
              </span>
            </Link>
          )
        })}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Programme Holberton</h2>
        <p className="mt-2 text-sm text-slate-600">
          Le programme original récupéré est consultable depuis la plateforme.
          Il reste séparé des contenus pédagogiques créés par C31.
        </p>
        <Link to="/programme" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
          Consulter le programme <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  )
}

export default AdminDashboardPage