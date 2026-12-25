import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, GraduationCap, Search } from 'lucide-react'
import { supabase } from '../../lib/supabase'

type Course = {
  id: string
  title: string
  description: string | null
  difficulty: string | null
}

function LearnPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadCourses() {
      if (!supabase) {
        setError('La connexion à la base de données est indisponible.')
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('learning_courses')
        .select('id, title, description, difficulty')
        .eq('status', 'published')
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) setError(error.message)
      else setCourses(data || [])

      setLoading(false)
    }

    loadCourses()
    return () => { active = false }
  }, [])

  const filteredCourses = courses.filter(course =>
    `${course.title} ${course.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-indigo-600">
          <GraduationCap size={18} />
          APPRENDRE
        </div>
        <h1 className="text-3xl font-bold text-slate-950">
          Développe tes compétences
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Des cours structurés pour comprendre les notions, progresser
          à ton rythme et mettre tes connaissances en pratique.
        </p>
      </div>

      <div className="mb-8 flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <Search size={19} className="text-slate-400" />
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Rechercher un cours..."
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {loading && <p className="text-slate-500">Chargement des cours...</p>}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && filteredCourses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <BookOpen className="mx-auto mb-4 text-slate-400" size={32} />
          <h2 className="text-lg font-semibold text-slate-900">
            {courses.length === 0 ? 'Les cours arrivent bientôt' : 'Aucun résultat'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {courses.length === 0
              ? 'Les cours seront publiés ici dès que leur contenu sera prêt.'
              : 'Essaie avec un autre terme de recherche.'}
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map(course => (
          <Link
            key={course.id}
            to={`/apprendre/${course.id}`}
            className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-lg"
          >
            <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen size={22} />
            </div>
            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700">
              {course.title}
            </h2>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
              {course.description || 'Découvre le contenu de ce cours.'}
            </p>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {course.difficulty || 'Tous niveaux'}
              </span>
              <span className="text-sm font-semibold text-indigo-600">
                Consulter →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}

export default LearnPage
