import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { ArrowLeft, CheckCircle2, XCircle, BookOpen, LoaderCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import 'highlight.js/styles/github.css'

type Course = {
  id: string
  title: string
  description: string
  difficulty: string
}

type Section = {
  id: string
  position: number
  title: string
  content: string
}

type Exercise = {
  id: string
  section_id: string
  position: number
  title: string
  prompt: string
  options: string[]
}

type ExerciseResult = {
  correct: boolean
  explanation: string
}

function LearnCoursePage() {
  const { courseId } = useParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [results, setResults] = useState<Record<string, ExerciseResult>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadCourse() {
      if (!supabase || !courseId) {
        setError('Connexion à la base de données indisponible.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data: courseData, error: courseError } = await supabase
        .from('learning_courses')
        .select('id, title, description, difficulty')
        .eq('id', courseId)
        .eq('status', 'published')
        .single()

      if (!active) return

      if (courseError || !courseData) {
        setError('Ce cours est introuvable ou n’est pas publié.')
        setLoading(false)
        return
      }

      const { data: sectionData, error: sectionError } = await supabase
        .from('learning_sections')
        .select('id, position, title, content')
        .eq('course_id', courseId)
        .order('position', { ascending: true })

      if (!active) return

      if (sectionError) {
        setError('Impossible de charger les leçons.')
        setLoading(false)
        return
      }

      const loadedSections = (sectionData || []) as Section[]
      const sectionIds = loadedSections.map((section) => section.id)

      let loadedExercises: Exercise[] = []

      if (sectionIds.length > 0) {
        const { data: exerciseData, error: exerciseError } = await supabase
          .from('learning_exercises')
          .select('id, section_id, position, title, prompt, options')
          .in('section_id', sectionIds)
          .eq('status', 'published')
          .order('position', { ascending: true })

        if (!active) return

        if (!exerciseError) {
          loadedExercises = (exerciseData || []) as Exercise[]
        }
      }

      if (!active) return

      setCourse(courseData as Course)
      setSections(loadedSections)
      setExercises(loadedExercises)
      setLoading(false)
    }

    void loadCourse()

    return () => {
      active = false
    }
  }, [courseId])

  async function submitAnswer(exerciseId: string) {
    const client = supabase
    const answer = answers[exerciseId]

    if (!client || !answer || submitting) return

    setSubmitting(exerciseId)

    const { data, error: submitError } = await client.rpc(
      'check_learning_exercise',
      {
        p_exercise_id: exerciseId,
        p_answer: answer,
      },
    )

    if (submitError) {
      window.alert(`Impossible de corriger la réponse : ${submitError.message}`)
      setSubmitting(null)
      return
    }

    const result = data as ExerciseResult

    setResults((previous) => ({
      ...previous,
      [exerciseId]: result,
    }))

    setSubmitting(null)
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <LoaderCircle className="mx-auto mb-4 animate-spin" size={30} />
        <p>Chargement du cours...</p>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="mb-6 text-red-500">{error || 'Cours introuvable.'}</p>
        <Link to="/apprendre" className="inline-flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={17} />
          Retour aux cours
        </Link>
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 text-slate-900 dark:text-slate-100 sm:px-6">
      <Link
        to="/apprendre"
        className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Retour aux cours
      </Link>

      <header className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <div className="mb-4 flex items-center gap-2 text-sm text-blue-600">
          <BookOpen size={18} />
          Parcours d’apprentissage C31
        </div>
        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {course.title}
        </h1>
        <p className="max-w-3xl leading-7 text-gray-600 dark:text-gray-300">
          {course.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm text-gray-500">
          <span>{sections.length} leçon(s)</span>
          <span>·</span>
          <span>{exercises.length} exercice(s)</span>
          <span>·</span>
          <span>{course.difficulty === 'beginner' ? 'Débutant' : course.difficulty}</span>
        </div>
      </header>

      {sections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
          Aucune leçon n’est encore disponible pour ce cours.
        </div>
      ) : (
        <div className="space-y-10">
          {sections.map((section) => {
            const sectionExercises = exercises.filter(
              (exercise) => exercise.section_id === section.id,
            )

            return (
              <section
                key={section.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-8"
              >
                <div className="mb-6 border-b border-gray-100 pb-5 dark:border-gray-800">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Leçon {section.position}
                  </p>
                  <h2 className="text-2xl font-bold">{section.title}</h2>
                </div>

                <article className="lesson-content max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                    {section.content}
                  </ReactMarkdown>
                </article>

                {sectionExercises.length > 0 && (
                  <div className="mt-10 space-y-5 border-t border-gray-200 pt-7 dark:border-gray-700">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        Mise en pratique
                      </p>
                      <h3 className="mt-1 text-xl font-bold">
                        Vérifie tes connaissances
                      </h3>
                    </div>

                    {sectionExercises.map((exercise, index) => {
                      const result = results[exercise.id]

                      return (
                        <div
                          key={exercise.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        >
                          <p className="mb-2 text-xs text-gray-500">
                            Question {index + 1}
                          </p>
                          <h4 className="mb-3 font-semibold">{exercise.title}</h4>
                          <p className="mb-5 leading-6">{exercise.prompt}</p>

                          <div className="space-y-2">
                            {exercise.options.map((option) => {
                              const selected = answers[exercise.id] === option

                              return (
                                <label
                                  key={option}
                                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                                    selected
                                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                                      : 'border-gray-200 hover:border-gray-400 dark:border-gray-700'
                                  } ${result ? 'cursor-default opacity-80' : ''}`}
                                >
                                  <input
                                    type="radio"
                                    name={exercise.id}
                                    value={option}
                                    checked={selected}
                                    disabled={Boolean(result) || submitting === exercise.id}
                                    onChange={() =>
                                      setAnswers((previous) => ({
                                        ...previous,
                                        [exercise.id]: option,
                                      }))
                                    }
                                    className="mt-1 accent-blue-600"
                                  />
                                  <span className="min-w-0 flex-1 break-words text-sm font-medium leading-6">{option}</span>
                                </label>
                              )
                            })}
                          </div>

                          {!result ? (
                            <button
                              type="button"
                              onClick={() => void submitAnswer(exercise.id)}
                              disabled={!answers[exercise.id] || submitting === exercise.id}
                              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {submitting === exercise.id ? 'Correction...' : 'Valider ma réponse'}
                            </button>
                          ) : (
                            <div
                              className={`mt-5 rounded-lg p-4 ${
                                result.correct
                                  ? 'bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-green-300'
                                  : 'bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-300'
                              }`}
                            >
                              <div className="mb-2 flex items-center gap-2 font-semibold">
                                {result.correct ? (
                                  <CheckCircle2 size={19} />
                                ) : (
                                  <XCircle size={19} />
                                )}
                                {result.correct ? 'Bonne réponse !' : 'Pas tout à fait.'}
                              </div>
                              <p className="text-sm leading-6">{result.explanation}</p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}
    </main>
  )
}

export default LearnCoursePage

