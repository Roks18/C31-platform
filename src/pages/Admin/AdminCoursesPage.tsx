import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

type Course = {
  id: string
  title: string
  description: string | null
  difficulty: string | null
  status: string
  related_project_id: string | null
}

type Section = {
  id: string
  course_id: string
  position: number
  title: string
  content: string
}

const emptyCourse = {
  title: '',
  description: '',
  difficulty: 'Débutant',
  related_project_id: '',
}

function AdminCoursesPage() {
  const { user, loading: authLoading } = useAuth()
  const [authorized, setAuthorized] = useState(false)
  const [checking, setChecking] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [selected, setSelected] = useState<Course | null>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [courseForm, setCourseForm] = useState(emptyCourse)
  const [sectionForm, setSectionForm] = useState({ title: '', content: '' })
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [editingCourse, setEditingCourse] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [projects, setProjects] = useState<{ id: string; title_original: string }[]>([])

  async function loadCourses() {
    if (!supabase) return

    const { data, error: queryError } = await supabase
      .from('learning_courses')
      .select('id, title, description, difficulty, status, related_project_id')
      .order('created_at', { ascending: false })

    if (queryError) {
      setError(queryError.message)
      return
    }

    setCourses(data || [])
  }

  async function loadSections(courseId: string) {
    if (!supabase) return

    const { data, error: queryError } = await supabase
      .from('learning_sections')
      .select('id, course_id, position, title, content')
      .eq('course_id', courseId)
      .order('position', { ascending: true })

    if (queryError) {
      setError(queryError.message)
      return
    }

    setSections(data || [])
  }

  useEffect(() => {
    let active = true

    async function initialize() {
      if (authLoading) return

      if (!user || !supabase) {
        setChecking(false)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

      if (!active) return

      if (profileError) {
        setError(profileError.message)
        setChecking(false)
        return
      }

      if (profile?.role !== 'admin') {
        setChecking(false)
        return
      }

      setAuthorized(true)

      const { data: projectData } = await supabase
        .from('projects')
        .select('id, title_original')
        .order('holberton_id', { ascending: true })

      if (active) setProjects(projectData || [])

      await loadCourses()
      if (active) setChecking(false)
    }

    initialize()

    return () => { active = false }
  }, [user, authLoading])

  function startEditCourse(course: Course) {
    setEditingCourse(course.id)
    setCourseForm({
      title: course.title,
      description: course.description || '',
      difficulty: course.difficulty || 'Débutant',
      related_project_id: course.related_project_id || '',
    })
    setSelected(course)
    loadSections(course.id)
    setMessage('')
    setError('')
  }

  function resetCourseForm() {
    setEditingCourse(null)
    setCourseForm(emptyCourse)
  }

  async function saveCourse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !user) return

    setSaving(true)
    setError('')
    setMessage('')

    const values = {
      title: courseForm.title.trim(),
      description: courseForm.description.trim(),
      difficulty: courseForm.difficulty,
      related_project_id: courseForm.related_project_id || null,
    }

    const result = editingCourse
      ? await supabase
          .from('learning_courses')
          .update(values)
          .eq('id', editingCourse)
          .select()
          .single()
      : await supabase
          .from('learning_courses')
          .insert({
            ...values,
            status: 'draft',
            created_by: user.id,
          })
          .select()
          .single()

    if (result.error) {
      setError(result.error.message)
    } else {
      setMessage(editingCourse ? 'Cours modifié.' : 'Cours créé en brouillon.')
      if (!editingCourse) {
        setSelected(result.data as Course)
        setSections([])
      } else {
        setSelected(result.data as Course)
      }
      resetCourseForm()
      await loadCourses()
    }

    setSaving(false)
  }

  async function changeStatus(course: Course, status: string) {
    if (!supabase) return

    setError('')
    const { error: updateError } = await supabase
      .from('learning_courses')
      .update({ status })
      .eq('id', course.id)

    if (updateError) setError(updateError.message)
    else {
      setMessage(`Statut du cours : ${status}.`)
      await loadCourses()
      if (selected?.id === course.id) {
        setSelected({ ...course, status })
      }
    }
  }

  async function saveSection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) return

    setSaving(true)
    setError('')
    setMessage('')

    const values = {
      title: sectionForm.title.trim(),
      content: sectionForm.content,
    }

    const result = editingSection
      ? await supabase
          .from('learning_sections')
          .update(values)
          .eq('id', editingSection)
      : await supabase
          .from('learning_sections')
          .insert({
            ...values,
            course_id: selected.id,
            position: sections.length + 1,
          })

    if (result.error) setError(result.error.message)
    else {
      setMessage(editingSection ? 'Section modifiée.' : 'Section ajoutée.')
      setSectionForm({ title: '', content: '' })
      setEditingSection(null)
      await loadSections(selected.id)
    }

    setSaving(false)
  }

  async function deleteSection(section: Section) {
    if (!supabase || !window.confirm(`Supprimer la section « ${section.title} » ?`)) return

    const { error: deleteError } = await supabase
      .from('learning_sections')
      .delete()
      .eq('id', section.id)

    if (deleteError) setError(deleteError.message)
    else {
      setMessage('Section supprimée.')
      if (selected) await loadSections(selected.id)
    }
  }

  if (authLoading || checking) {
    return <main className="mx-auto max-w-6xl px-5 py-12">Vérification des accès...</main>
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

  if (!authorized) {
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
      <Link to="/apprendre" className="text-sm font-medium text-indigo-600">← Retour à Apprendre</Link>

      <header className="mb-8 mt-5">
        <h1 className="text-3xl font-bold text-slate-950">Administration des cours</h1>
        <p className="mt-2 text-slate-600">Crée, organise et publie les contenus pédagogiques de C31.</p>
      </header>

      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 text-xl font-bold">{editingCourse ? 'Modifier le cours' : 'Créer un cours'}</h2>

            <form onSubmit={saveCourse} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Titre</label>
                <input required maxLength={150} value={courseForm.title}
                  onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea rows={4} value={courseForm.description}
                  onChange={e => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Niveau</label>
                <select value={courseForm.difficulty}
                  onChange={e => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3">
                  <option>Débutant</option>
                  <option>Intermédiaire</option>
                  <option>Avancé</option>
                  <option>Tous niveaux</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Projet Holberton associé (facultatif)</label>
                <select value={courseForm.related_project_id}
                  onChange={e => setCourseForm({ ...courseForm, related_project_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3">
                  <option value="">Aucun projet associé</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.title_original}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button disabled={saving} className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  {saving ? 'Enregistrement...' : editingCourse ? 'Enregistrer les modifications' : 'Créer en brouillon'}
                </button>
                {editingCourse && (
                  <button type="button" onClick={resetCourseForm} className="rounded-xl border px-5 py-3 text-sm">
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Cours existants</h2>
              <span className="text-sm text-slate-500">{courses.length} cours</span>
            </div>

            {courses.length === 0 && <p className="text-sm text-slate-500">Aucun cours créé pour le moment.</p>}

            <div className="space-y-3">
              {courses.map(course => (
                <div key={course.id} className={`rounded-xl border p-4 ${selected?.id === course.id ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{course.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{course.difficulty || 'Niveau non défini'} · {course.status}</p>
                    </div>
                    <button onClick={() => startEditCourse(course)} className="text-sm font-semibold text-indigo-600">Modifier</button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => { setSelected(course); loadSections(course.id) }} className="rounded-lg border px-3 py-2 text-xs font-medium">
                      Gérer les sections
                    </button>
                    {course.status !== 'published' && (
                      <button onClick={() => changeStatus(course, 'published')} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white">
                        Publier
                      </button>
                    )}
                    {course.status !== 'draft' && (
                      <button onClick={() => changeStatus(course, 'draft')} className="rounded-lg border px-3 py-2 text-xs">
                        Mettre en brouillon
                      </button>
                    )}
                    {course.status !== 'archived' && (
                      <button onClick={() => changeStatus(course, 'archived')} className="rounded-lg border px-3 py-2 text-xs">
                        Archiver
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-2 text-xl font-bold">Sections du cours</h2>
          {selected ? (
            <>
              <p className="mb-5 text-sm text-slate-500">{selected.title}</p>

              <div className="mb-6 space-y-3">
                {sections.map((section, index) => (
                  <div key={section.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-indigo-600">SECTION {index + 1}</p>
                        <h3 className="mt-1 font-semibold">{section.title}</h3>
                      </div>
                      <div className="flex gap-3 text-sm">
                        <button onClick={() => {
                          setEditingSection(section.id)
                          setSectionForm({ title: section.title, content: section.content })
                        }} className="font-semibold text-indigo-600">Modifier</button>
                        <button onClick={() => deleteSection(section)} className="font-semibold text-red-600">Supprimer</button>
                      </div>
                    </div>
                  </div>
                ))}
                {sections.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Aucune section pour ce cours.</p>}
              </div>

              <form onSubmit={saveSection} className="space-y-4 border-t border-slate-200 pt-6">
                <h3 className="font-bold">{editingSection ? 'Modifier la section' : 'Ajouter une section'}</h3>
                <div>
                  <label className="mb-1 block text-sm font-medium">Titre de la section</label>
                  <input required value={sectionForm.title}
                    onChange={e => setSectionForm({ ...sectionForm, title: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3" />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Contenu (Markdown accepté)</label>
                  <textarea required rows={12} value={sectionForm.content}
                    onChange={e => setSectionForm({ ...sectionForm, content: e.target.value })}
                    placeholder={'# Introduction\n\nExplique la notion ici...\n\n```c\nprintf("Exemple");\n```'}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-sm" />
                </div>
                <div className="flex flex-wrap gap-3">
                  <button disabled={saving} className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                    {saving ? 'Enregistrement...' : editingSection ? 'Enregistrer la section' : 'Ajouter la section'}
                  </button>
                  {editingSection && (
                    <button type="button" onClick={() => {
                      setEditingSection(null)
                      setSectionForm({ title: '', content: '' })
                    }} className="rounded-xl border px-5 py-3 text-sm">Annuler</button>
                  )}
                </div>
              </form>
            </>
          ) : (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              Sélectionne un cours pour gérer ses sections.
            </p>
          )}
        </section>
      </div>
    </main>
  )
}

export default AdminCoursesPage
