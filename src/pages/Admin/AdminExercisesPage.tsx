import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, BookOpen, CheckCircle2, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

const exerciseTypes = [
  ['multiple_choice', 'QCM'],
  ['short_answer', 'Réponse courte'],
  ['output_prediction', 'Prédiction de sortie'],
  ['code_reading', 'Lecture de code'],
  ['debugging', 'Débogage'],
  ['guided_lab', 'Atelier guidé'],
  ['terminal_lab', 'Atelier terminal'],
  ['case_study', 'Étude de cas'],
  ['project', 'Projet pratique'],
  ['assessment', 'Évaluation'],
]

const evaluationModes = [
  ['automatic', 'Automatique'],
  ['manual', 'Manuelle'],
  ['rubric', 'Grille de critères'],
  ['hybrid', 'Hybride'],
]

type Course = {
  id: string
  title: string
  status: string
}

type Section = {
  id: string
  course_id: string
  title: string
  position: number
}

type Exercise = {
  id: string
  section_id: string
  position: number
  exercise_type: string
  title: string
  prompt: string
  options: string[]
  status: string
  instructions: string | null
  expected_output: string | null
  evaluation_mode: string
  rubric: unknown[]
  max_score: number | null
  time_limit_minutes: number | null
  allow_hints: boolean
  hints: unknown[]
  metadata: Record<string, unknown>
}

const emptyForm = {
  section_id: '',
  position: '1',
  exercise_type: 'multiple_choice',
  title: '',
  prompt: '',
  instructions: '',
  options: '',
  expected_output: '',
  evaluation_mode: 'automatic',
  rubric: '[]',
  max_score: '',
  time_limit_minutes: '',
  allow_hints: true,
  hints: '[]',
  metadata: '{}',
  status: 'draft',
  correct_answer: '""',
  explanation: '',
}

function parseJson(value: string, label: string) {
  try {
    return JSON.parse(value)
  } catch {
    throw new Error(`Le champ « ${label} » contient un JSON invalide.`)
  }
}

type ExerciseAttempt = {
  id: string
  user_id: string | null
  exercise_id: string
  submitted_answer: unknown
  is_correct: boolean | null
  attempted_at: string
  review_status: string
  score: number | null
  feedback: string | null
}
async function fetchExerciseData() {
  if (!supabase) return { error: 'Supabase n’est pas configuré.' }

  const [courseResult, sectionResult, exerciseResult, attemptResult] = await Promise.all([
    supabase.from('learning_courses').select('id,title,status').order('created_at'),
    supabase.from('learning_sections').select('id,course_id,title,position').order('position'),
    supabase.from('learning_exercises').select('*').order('position'),
    supabase.from('learning_exercise_attempts')
      .select('id,user_id,exercise_id,submitted_answer,is_correct,attempted_at,review_status,score,feedback')
      .order('attempted_at', { ascending: false }).limit(200),
  ])

  const failed = courseResult.error || sectionResult.error || exerciseResult.error || attemptResult.error
  if (failed) return { error: failed.message }

  return {
    courses: (courseResult.data || []) as Course[],
    sections: (sectionResult.data || []) as Section[],
    exercises: (exerciseResult.data || []) as Exercise[],
    attempts: (attemptResult.data || []) as ExerciseAttempt[],
  }
}

function AdminExercisesPage() {
  const { user, loading: authLoading, isAdmin } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [sections, setSections] = useState<Section[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [courseFilter, setCourseFilter] = useState('')
  const [sectionFilter, setSectionFilter] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(() => supabase ? '' : 'Supabase n’est pas configuré.')
  const [version, setVersion] = useState(0)
  const [attempts, setAttempts] = useState<ExerciseAttempt[]>([])
  const [reviewingId, setReviewingId] = useState<string | null>(null)
  const [reviewScore, setReviewScore] = useState('')
  const [reviewFeedback, setReviewFeedback] = useState('')
  const [reviewSaving, setReviewSaving] = useState(false)

  useEffect(() => {
    if (authLoading || !isAdmin || !supabase) return

    let cancelled = false

    fetchExerciseData().then(result => {
      if (cancelled) return

      if ('error' in result) {
        setError(result.error ?? '')
      } else {
        setCourses(result.courses)
        setSections(result.sections)
        setExercises(result.exercises)
        setAttempts(result.attempts)
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [authLoading, isAdmin, version])

  function reload() {
    setVersion(current => current + 1)
  }

  const filteredSections = useMemo(
    () => sections.filter(section => !courseFilter || section.course_id === courseFilter),
    [sections, courseFilter],
  )

  const filteredExercises = useMemo(() => {
    return exercises.filter(exercise => {
      const section = sections.find(item => item.id === exercise.section_id)
      const matchesCourse = !courseFilter || section?.course_id === courseFilter
      const matchesSection = !sectionFilter || exercise.section_id === sectionFilter
      return matchesCourse && matchesSection
    })
  }, [exercises, sections, courseFilter, sectionFilter])

  function updateForm<K extends keyof typeof emptyForm>(key: K, value: typeof emptyForm[K]) {
    setForm(previous => ({ ...previous, [key]: value }))
  }

  function resetForm() {
    setEditingId(null)
    setForm({
      ...emptyForm,
      section_id: sectionFilter || filteredSections[0]?.id || sections[0]?.id || '',
    })
  }

  async function editExercise(exercise: Exercise) {
    if (!supabase) return

    setError('')
    setMessage('')

    const { data: answer, error: answerError } = await supabase
      .from('learning_exercise_answers')
      .select('correct_answer,explanation')
      .eq('exercise_id', exercise.id)
      .maybeSingle()

    if (answerError) {
      setError(`Impossible de charger le corrigé : ${answerError.message}`)
      return
    }

    setEditingId(exercise.id)
    setForm({
      section_id: exercise.section_id,
      position: String(exercise.position),
      exercise_type: exercise.exercise_type,
      title: exercise.title,
      prompt: exercise.prompt,
      instructions: exercise.instructions || '',
      options: Array.isArray(exercise.options) ? exercise.options.join('\n') : '',
      expected_output: exercise.expected_output || '',
      evaluation_mode: exercise.evaluation_mode,
      rubric: JSON.stringify(exercise.rubric || [], null, 2),
      max_score: exercise.max_score === null ? '' : String(exercise.max_score),
      time_limit_minutes: exercise.time_limit_minutes === null ? '' : String(exercise.time_limit_minutes),
      allow_hints: exercise.allow_hints,
      hints: JSON.stringify(exercise.hints || [], null, 2),
      metadata: JSON.stringify(exercise.metadata || {}, null, 2),
      status: exercise.status,
      correct_answer: JSON.stringify(answer?.correct_answer ?? '', null, 2),
      explanation: answer?.explanation || '',
    })

    setMessage('Exercice chargé dans le formulaire.')
  }

  async function saveExercise(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !user) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (!form.section_id) throw new Error('Choisis une section.')
      if (!form.title.trim() || !form.prompt.trim()) throw new Error('Le titre et l’énoncé sont obligatoires.')

      const options = form.options
        .split('\n')
        .map(option => option.trim())
        .filter(Boolean)

      if (form.exercise_type === 'multiple_choice' && options.length < 2) {
        throw new Error('Un QCM doit contenir au moins deux propositions.')
      }

      const correctAnswer = parseJson(form.correct_answer, 'Réponse attendue')
      const rubric = parseJson(form.rubric, 'Barème')
      const hints = parseJson(form.hints, 'Indices')
      const metadata = parseJson(form.metadata, 'Métadonnées')

      if (!Array.isArray(rubric)) throw new Error('Le barème doit être un tableau JSON.')
      if (!Array.isArray(hints)) throw new Error('Les indices doivent être un tableau JSON.')
      if (metadata === null || Array.isArray(metadata) || typeof metadata !== 'object') {
        throw new Error('Les métadonnées doivent être un objet JSON.')
      }

      if (form.exercise_type === 'multiple_choice' && !options.includes(String(correctAnswer))) {
        throw new Error('Pour un QCM, la réponse attendue doit correspondre exactement à une proposition.')
      }

      if (!form.explanation.trim()) throw new Error('L’explication du corrigé est obligatoire.')

      const payload = {
        section_id: form.section_id,
        position: Math.max(1, Number.parseInt(form.position, 10) || 1),
        exercise_type: form.exercise_type,
        title: form.title.trim(),
        prompt: form.prompt.trim(),
        options,
        instructions: form.instructions.trim() || null,
        expected_output: form.expected_output.trim() || null,
        evaluation_mode: form.evaluation_mode,
        rubric,
        max_score: form.max_score === '' ? null : Number(form.max_score),
        time_limit_minutes: form.time_limit_minutes === '' ? null : Number(form.time_limit_minutes),
        allow_hints: form.allow_hints,
        hints,
        metadata,
        status: 'draft',
      }

      if (payload.max_score !== null && (!Number.isFinite(payload.max_score) || payload.max_score < 0)) {
        throw new Error('Le score maximal doit être un nombre positif.')
      }
      if (payload.time_limit_minutes !== null && (!Number.isInteger(payload.time_limit_minutes) || payload.time_limit_minutes < 1)) {
        throw new Error('La durée doit être un nombre entier supérieur à zéro.')
      }

      let exerciseId = editingId

      if (editingId) {
        
    const { error: updateError } = await supabase
          .from('learning_exercises')
          .update(payload)
          .eq('id', editingId)

        if (updateError) throw updateError
      } else {
        const { data, error: insertError } = await supabase
          .from('learning_exercises')
          .insert(payload)
          .select('id')
          .single()

        if (insertError) throw insertError
        exerciseId = data.id
      }

      const { error: answerError } = await supabase
        .from('learning_exercise_answers')
        .upsert({
          exercise_id: exerciseId,
          correct_answer: correctAnswer,
          explanation: form.explanation.trim(),
        }, { onConflict: 'exercise_id' })

      if (answerError) {
        await supabase.from('learning_exercises').update({ status: 'draft' }).eq('id', exerciseId)
        throw new Error(`L’exercice est enregistré en brouillon, mais le corrigé n’a pas pu être sauvegardé : ${answerError.message}`)
      }

      if (form.status !== 'draft') {
        const { error: statusError } = await supabase
          .from('learning_exercises')
          .update({ status: form.status })
          .eq('id', exerciseId)

        if (statusError) throw statusError
      }

      setMessage(editingId ? 'Exercice modifié avec succès.' : 'Exercice créé avec succès.')
      resetForm()
      reload()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Une erreur est survenue.')
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(exercise: Exercise, status: string) {
    if (!supabase) return

    setError('')
    setMessage('')

    try {
      if (status === 'published') {
        const { data: answer, error: answerError } = await supabase
          .from('learning_exercise_answers')
          .select('exercise_id')
          .eq('exercise_id', exercise.id)
          .maybeSingle()

        if (answerError) throw answerError

        if (!answer) {
          throw new Error('Ajoute et enregistre le corrigé privé avant de publier cet exercice.')
        }
      }

      const { error: updateError } = await supabase
        .from('learning_exercises')
        .update({ status })
        .eq('id', exercise.id)

      if (updateError) throw updateError

      setMessage(
        status === 'published'
          ? 'Exercice publié.'
          : status === 'archived'
            ? 'Exercice archivé.'
            : 'Exercice remis en brouillon.'
      )

      reload()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Changement de statut impossible.')
    }
  }
  async function saveReview(status: 'reviewed' | 'returned') {
    if (!supabase || !user || !reviewingId || reviewSaving) return

    const numericScore = reviewScore.trim() === '' ? null : Number(reviewScore)

    if (numericScore !== null && (!Number.isFinite(numericScore) || numericScore < 0)) {
      setError('La note doit être un nombre positif ou nul.')
      return
    }

    const selected = attempts.find(item => item.id === reviewingId)
    const exercise = exercises.find(item => item.id === selected?.exercise_id)

    if (!selected) {
      setError('Tentative introuvable. Actualise la page.')
      return
    }

    if (numericScore !== null && exercise?.max_score != null && numericScore > exercise.max_score) {
      setError(`La note ne peut pas dépasser ${exercise.max_score}.`)
      return
    }

    setReviewSaving(true)
    setError('')
    setMessage('')

    try {
      const { error: updateError } = await supabase
        .from('learning_exercise_attempts')
        .update({
          score: numericScore,
          feedback: reviewFeedback.trim() || null,
          is_correct: null,
          review_status: status,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        })
        .eq('id', reviewingId)

      if (updateError) throw updateError

      setMessage(
        status === 'reviewed'
          ? 'Correction enregistrée.'
          : 'Travail renvoyé à l’étudiant.'
      )

      setReviewingId(null)
      setReviewScore('')
      setReviewFeedback('')

      reload()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Correction impossible.')
    } finally {
      setReviewSaving(false)
    }
  }
  if (authLoading || (isAdmin && loading)) {
    return <main className="mx-auto max-w-6xl px-5 py-12">Vérification des accès et chargement...</main>
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-2xl font-bold">Connexion nécessaire</h1>
        <p className="mt-3 text-slate-600">Connecte-toi avec ton compte administrateur.</p>
        <Link to="/connexion" className="mt-5 inline-block text-indigo-600">Se connecter →</Link>
      </main>
    )
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-2xl font-bold">Accès réservé</h1>
        <p className="mt-3 text-slate-600">Cette page est réservée aux administrateurs de C31.</p>
        <Link to="/apprendre" className="mt-5 inline-block text-indigo-600">Retour aux cours →</Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <Link to="/administration" className="text-sm font-medium text-indigo-600">← Retour à l’administration</Link>

      <header className="mb-8 mt-5">
        <p className="text-sm font-semibold text-indigo-600">GESTION PÉDAGOGIQUE</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Administration des exercices</h1>
        <p className="mt-2 text-slate-600">Crée, organise, corrige et publie les activités des cours C31.</p>
      </header>

      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Filtrer par cours
          <select value={courseFilter} onChange={event => {
            setCourseFilter(event.target.value)
            setSectionFilter('')
          }} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3">
            <option value="">Tous les cours</option>
            {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Filtrer par section
          <select value={sectionFilter} onChange={event => setSectionFilter(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3">
            <option value="">Toutes les sections</option>
            {filteredSections.map(section => <option key={section.id} value={section.id}>{section.title}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Exercices existants</h2>
              <p className="mt-1 text-sm text-slate-500">{filteredExercises.length} activité(s)</p>
            </div>
            <button onClick={resetForm} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
              Créer un exercice
            </button>
          </div>

          <div className="space-y-3">
            {filteredExercises.map(exercise => {
              const section = sections.find(item => item.id === exercise.section_id)
              const course = courses.find(item => item.id === section?.course_id)
              const typeLabel = exerciseTypes.find(item => item[0] === exercise.exercise_type)?.[1] || exercise.exercise_type

              return (
                <article key={exercise.id} className={`rounded-xl border p-4 ${editingId === exercise.id ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{exercise.position}. {exercise.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{course?.title || 'Cours inconnu'} · {section?.title || 'Section inconnue'}</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-slate-100 px-2 py-1">{typeLabel}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-1">{exercise.evaluation_mode}</span>
                        <span className={`rounded-full px-2 py-1 ${exercise.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{exercise.status}</span>
                      </div>
                    </div>
                    <button onClick={() => editExercise(exercise)} className="text-sm font-semibold text-indigo-600">Modifier</button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {exercise.status !== 'published' && (
                      <button onClick={() => changeStatus(exercise, 'published')} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white">
                        Publier
                      </button>
                    )}
                    {exercise.status !== 'draft' && (
                      <button onClick={() => changeStatus(exercise, 'draft')} className="rounded-lg border px-3 py-2 text-xs">
                        Mettre en brouillon
                      </button>
                    )}
                    {exercise.status !== 'archived' && (
                      <button onClick={() => changeStatus(exercise, 'archived')} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs">
                        <Archive size={13} /> Archiver
                      </button>
                    )}
                  </div>
                </article>
              )
            })}

            {filteredExercises.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">Aucun exercice pour ce filtre.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><BookOpen size={20} /></span>
            <div>
              <h2 className="text-xl font-bold">{editingId ? 'Modifier l’exercice' : 'Nouvel exercice'}</h2>
              <p className="text-sm text-slate-500">Le corrigé reste dans la table privée.</p>
            </div>
          </div>

          <form onSubmit={saveExercise} className="space-y-4">
            <label className="block text-sm font-medium">Section
              <select required value={form.section_id} onChange={event => updateForm('section_id', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3">
                <option value="">Choisir une section</option>
                {sections.map(section => {
                  const course = courses.find(item => item.id === section.course_id)
                  return <option key={section.id} value={section.id}>{course?.title || 'Cours'} — {section.title}</option>
                })}
              </select>
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">Type d’activité
                <select value={form.exercise_type} onChange={event => updateForm('exercise_type', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3">
                  {exerciseTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Position
                <input type="number" min="1" required value={form.position} onChange={event => updateForm('position', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
              </label>
            </div>

            <label className="block text-sm font-medium">Titre
              <input required maxLength={180} value={form.title} onChange={event => updateForm('title', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>

            <label className="block text-sm font-medium">Énoncé
              <textarea required rows={4} value={form.prompt} onChange={event => updateForm('prompt', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>

            <label className="block text-sm font-medium">Consignes complémentaires
              <textarea rows={3} value={form.instructions} onChange={event => updateForm('instructions', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>

            {form.exercise_type === 'multiple_choice' && (
              <label className="block text-sm font-medium">Propositions du QCM (une par ligne)
                <textarea rows={4} value={form.options} onChange={event => updateForm('options', event.target.value)}
                  placeholder={'Première proposition\nDeuxième proposition\nTroisième proposition'}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
              </label>
            )}

            <label className="block text-sm font-medium">Réponse attendue (JSON)
              <textarea required rows={3} value={form.correct_answer} onChange={event => updateForm('correct_answer', event.target.value)}
                placeholder={'"Réponse exacte" ou {"clé":"valeur"}'}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-mono text-sm" />
              <span className="mt-1 block text-xs font-normal text-slate-500">Pour un QCM, écris la proposition exacte entre guillemets, par exemple "git status".</span>
            </label>

            <label className="block text-sm font-medium">Explication du corrigé
              <textarea required rows={3} value={form.explanation} onChange={event => updateForm('explanation', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">Mode d’évaluation
                <select value={form.evaluation_mode} onChange={event => updateForm('evaluation_mode', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3">
                  {evaluationModes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Score maximal
                <input type="number" min="0" step="0.5" value={form.max_score} onChange={event => updateForm('max_score', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
              </label>
            </div>

            <label className="block text-sm font-medium">Durée indicative (minutes)
              <input type="number" min="1" value={form.time_limit_minutes} onChange={event => updateForm('time_limit_minutes', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </label>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={form.allow_hints} onChange={event => updateForm('allow_hints', event.target.checked)} />
              Autoriser l’affichage des indices
            </label>

            <label className="block text-sm font-medium">Indices (JSON tableau)
              <textarea rows={3} value={form.hints} onChange={event => updateForm('hints', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-mono text-sm" />
            </label>

            <label className="block text-sm font-medium">Barème / critères (JSON tableau)
              <textarea rows={3} value={form.rubric} onChange={event => updateForm('rubric', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-mono text-sm" />
            </label>

            <label className="block text-sm font-medium">Métadonnées (JSON objet)
              <textarea rows={2} value={form.metadata} onChange={event => updateForm('metadata', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 font-mono text-sm" />
            </label>

            <label className="block text-sm font-medium">Publication
              <select value={form.status} onChange={event => updateForm('status', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3">
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="archived">Archivé</option>
              </select>
            </label>

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4">
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                <Save size={16} /> {saving ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Créer l’exercice'}
              </button>
              <button type="button" onClick={resetForm} className="rounded-xl border px-5 py-3 text-sm">
                Réinitialiser
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Travaux à corriger</h2>
            <p className="mt-1 text-sm text-slate-500">{attempts.filter(item => item.review_status === 'submitted').length} en attente · {attempts.length} au total</p>
          </div>
          <button type="button" onClick={reload} className="rounded-lg border px-3 py-2 text-sm">Actualiser</button>
        </div>

        {attempts.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Aucune soumission pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {attempts.map(attempt => {
              const exercise = exercises.find(item => item.id === attempt.exercise_id)
              const isSelected = reviewingId === attempt.id
              return (
                <article key={attempt.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{exercise?.title || 'Exercice supprimé ou introuvable'}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {attempt.user_id ? `Compte : ${attempt.user_id}` : 'Soumission sans compte'} · {new Date(attempt.attempted_at).toLocaleString('fr-FR')}
                      </p>
                      <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs">{attempt.review_status}</span>
                    </div>
                    <button type="button" onClick={() => {
                      setReviewingId(isSelected ? null : attempt.id)
                      setReviewScore(attempt.score == null ? '' : String(attempt.score))
                      setReviewFeedback(attempt.feedback || '')
                    }} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
                      {isSelected ? 'Fermer' : 'Corriger'}
                    </button>
                  </div>
                  <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-xs">{typeof attempt.submitted_answer === 'string' ? attempt.submitted_answer : JSON.stringify(attempt.submitted_answer, null, 2)}</pre>
                  {attempt.score != null && <p className="mt-2 text-sm font-medium">Note : {attempt.score}{exercise?.max_score != null ? ` / ${exercise.max_score}` : ''}</p>}
                  {attempt.feedback && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">Retour : {attempt.feedback}</p>}
                  {isSelected && (
                    <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                      <label className="block text-sm font-medium">Note {exercise?.max_score != null ? `(sur ${exercise.max_score})` : '(facultative)'}
                        <input type="number" min="0" step="0.5" max={exercise?.max_score ?? undefined} value={reviewScore}
                          onChange={event => setReviewScore(event.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2" />
                      </label>
                      <label className="block text-sm font-medium">Retour pédagogique
                        <textarea rows={4} value={reviewFeedback} onChange={event => setReviewFeedback(event.target.value)}
                          placeholder="Explique les réussites et les points à retravailler..." className="mt-1 w-full rounded-lg border px-3 py-2" />
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={reviewSaving} onClick={() => saveReview('reviewed')}
                          className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                          {reviewSaving ? 'Enregistrement...' : 'Valider la correction'}
                        </button>
                        <button type="button" disabled={reviewSaving} onClick={() => saveReview('returned')}
                          className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-semibold text-amber-800 disabled:opacity-50">
                          Renvoyer avec commentaires
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
      <p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
        <CheckCircle2 size={15} /> Les réponses attendues et explications sont enregistrées séparément des exercices publics.
      </p>
    </main>
  )
}

export default AdminExercisesPage

