import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Save, RefreshCw, Search, BookOpen } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

type Domain = 'linux' | 'git' | 'c' | 'networks' | 'cybersecurity'
type Status = 'draft' | 'published' | 'archived'

type Competency = {
  id: string
  code: string
  domain: Domain
  title: string
  description: string
  success_criteria: string[]
  status: Status
}

const domains: { id: Domain; label: string }[] = [
  { id: 'linux', label: 'Linux et systèmes' },
  { id: 'git', label: 'Git et GitHub' },
  { id: 'c', label: 'Programmation C' },
  { id: 'networks', label: 'Réseaux' },
  { id: 'cybersecurity', label: 'Cybersécurité' },
]

const levels = [
  { code: 'N0', name: 'Non évalué', description: 'Aucune preuve suffisante.' },
  { code: 'N1', name: 'Découverte', description: 'Reconnaître et expliquer simplement avec de l’aide.' },
  { code: 'N2', name: 'Application guidée', description: 'Appliquer une méthode connue avec des indications.' },
  { code: 'N3', name: 'Autonomie', description: 'Résoudre un problème courant sans aide directe.' },
  { code: 'N4', name: 'Maîtrise', description: 'Traiter une situation nouvelle, justifier et vérifier ses choix.' },
]

function AdminCompetenciesPage() {
  const { user, loading: authLoading, isAdmin } = useAuth()
  const [competencies, setCompetencies] = useState<Competency[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [domainFilter, setDomainFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [criteriaText, setCriteriaText] = useState('[]')
  const [status, setStatus] = useState<Status>('draft')
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [version, setVersion] = useState(0)
  const [formSource, setFormSource] = useState<Competency | null>(null)

  const selected = competencies.find(item => item.id === selectedId) ?? null

  // Remplit le formulaire quand la compétence sélectionnée change.
  if (selected && selected !== formSource) {
    setFormSource(selected)
    setTitle(selected.title)
    setDescription(selected.description)
    setCriteriaText(JSON.stringify(selected.success_criteria || [], null, 2))
    setStatus(selected.status)
    if (selected.id !== formSource?.id) {
      setError('')
      setMessage('')
    }
  }

  const filtered = useMemo(() => {
    return competencies.filter(item => {
      const matchesDomain = domainFilter === 'all' || item.domain === domainFilter
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const term = search.trim().toLowerCase()
      const matchesSearch = !term ||
        item.code.toLowerCase().includes(term) ||
        item.title.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)

      return matchesDomain && matchesStatus && matchesSearch
    })
  }, [competencies, domainFilter, statusFilter, search])

  useEffect(() => {
    if (authLoading || !isAdmin || !supabase) return

    let cancelled = false

    supabase
      .from('learning_competencies')
      .select('id, code, domain, title, description, success_criteria, status')
      .order('code', { ascending: true })
      .then(({ data, error: queryError }) => {
        if (cancelled) return

        if (queryError) {
          setError(queryError.message)
        } else {
          const rows = (data || []) as Competency[]
          setCompetencies(rows)
          setSelectedId(current =>
            rows.some(item => item.id === current) ? current : rows[0]?.id || '',
          )
        }

        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [authLoading, isAdmin, version])

  function refresh() {
    setLoading(Boolean(supabase))
    setError('')
    setVersion(current => current + 1)
  }

  async function saveCompetency(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected || saving) return

    setError('')
    setMessage('')

    let criteria: string[]

    try {
      const parsed = JSON.parse(criteriaText)
      if (!Array.isArray(parsed) || !parsed.every(item => typeof item === 'string')) {
        throw new Error('Les critères doivent être une liste de textes.')
      }
      criteria = parsed.map(item => item.trim()).filter(Boolean)
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : 'Format JSON invalide.')
      return
    }

    if (status === 'published' && criteria.length === 0) {
      setError('Ajoute au moins un critère de réussite avant de publier cette compétence.')
      return
    }

    setSaving(true)

    try {
      if (status === 'published') {
        const { data: links, error: linksError } = await supabase
          .from('learning_activity_competencies')
          .select('exercise_id')
          .eq('competency_id', selected.id)

        if (linksError) throw linksError

        const exerciseIds = (links || []).map(
          (item: { exercise_id: string }) => item.exercise_id
        )

        if (exerciseIds.length === 0) {
          throw new Error('Associe au moins un exercice à cette compétence avant de la publier.')
        }

        const { data: publishedExercises, error: exerciseError } = await supabase
          .from('learning_exercises')
          .select('id')
          .in('id', exerciseIds)
          .eq('status', 'published')
          .limit(1)

        if (exerciseError) throw exerciseError

        if (!publishedExercises?.length) {
          throw new Error('Associe au moins un exercice publié à cette compétence.')
        }
      }

      const { data, error: updateError } = await supabase
        .from('learning_competencies')
        .update({
          title: title.trim(),
          description: description.trim(),
          success_criteria: criteria,
          status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selected.id)
        .select('id, code, domain, title, description, success_criteria, status')
        .single()

      if (updateError) throw updateError

      setCompetencies(current =>
        current.map(item => item.id === selected.id ? data as Competency : item)
      )
      setMessage('Compétence enregistrée.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Enregistrement impossible.')
    } finally {
      setSaving(false)
    }
  }
  const counts = {
    total: competencies.length,
    draft: competencies.filter(item => item.status === 'draft').length,
    published: competencies.filter(item => item.status === 'published').length,
    archived: competencies.filter(item => item.status === 'archived').length,
  }

  if (authLoading || (isAdmin && loading)) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Chargement du référentiel...</main>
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
      <Link to="/administration" className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600">
        <ArrowLeft size={16} /> Administration
      </Link>

      <header className="mb-8 mt-5">
        <p className="text-sm font-semibold text-indigo-600">RÉFÉRENTIEL PÉDAGOGIQUE C31</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Compétences</h1>
        <p className="mt-2 text-slate-600">
          Gérer les compétences, leurs critères de réussite et leur publication.
        </p>
      </header>

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Compétences', value: counts.total },
          { label: 'En brouillon', value: counts.draft },
          { label: 'Publiées', value: counts.published },
          { label: 'Archivées', value: counts.archived },
        ].map(item => (
          <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{item.value}</p>
          </div>
        ))}
      </div>

      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">Niveaux de maîtrise</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {levels.map(level => (
            <div key={level.code} className="rounded-xl bg-slate-50 p-4">
              <p className="font-bold text-indigo-700">{level.code} · {level.name}</p>
              <p className="mt-2 text-sm text-slate-600">{level.description}</p>
            </div>
          ))}
        </div>
      </section>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-4 text-sm text-green-700">{message}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.4fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Liste des compétences</h2>
            <button onClick={refresh} className="rounded-lg border p-2" title="Actualiser">
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="mb-3 relative">
            <Search size={17} className="absolute left-3 top-3 text-slate-400" />
            <input value={search} onChange={event => setSearch(event.target.value)}
              placeholder="Rechercher une compétence..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm" />
          </div>

          <select value={domainFilter} onChange={event => setDomainFilter(event.target.value)}
            className="mb-3 w-full rounded-xl border border-slate-200 p-3 text-sm">
            <option value="all">Tous les domaines</option>
            {domains.map(domain => <option key={domain.id} value={domain.id}>{domain.label}</option>)}
          </select>

          <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}
            className="mb-4 w-full rounded-xl border border-slate-200 p-3 text-sm">
            <option value="all">Tous les statuts</option>
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
            <option value="archived">Archivé</option>
          </select>

          <p className="mb-3 text-xs text-slate-500">{filtered.length} résultat(s)</p>

          <div className="max-h-[650px] space-y-2 overflow-y-auto pr-1">
            {filtered.map(item => (
              <button key={item.id} onClick={() => setSelectedId(item.id)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  selectedId === item.id ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'
                }`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-700">{item.code}</span>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                    item.status === 'published' ? 'bg-green-100 text-green-700' :
                    item.status === 'archived' ? 'bg-slate-200 text-slate-600' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {item.status === 'published' ? 'Publié' : item.status === 'archived' ? 'Archivé' : 'Brouillon'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-slate-800">{item.title}</p>
              </button>
            ))}
            {filtered.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Aucun résultat.</p>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          {selected ? (
            <>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-indigo-700">{selected.code}</p>
                  <h2 className="mt-1 text-xl font-bold">Modifier la compétence</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {domains.find(item => item.id === selected.domain)?.label}
                  </p>
                </div>
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">{selected.domain}</span>
              </div>

              <form onSubmit={saveCompetency} className="space-y-5">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Titre</label>
                  <input required maxLength={200} value={title} onChange={event => setTitle(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3" />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">Définition de la compétence</label>
                  <textarea required rows={4} value={description}
                    onChange={event => setDescription(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3" />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">Critères de réussite</label>
                  <p className="mb-2 text-xs text-slate-500">
                    Format JSON : une liste de critères formulés comme des résultats observables.
                  </p>
                  <textarea required rows={9} value={criteriaText}
                    onChange={event => setCriteriaText(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 font-mono text-sm"
                    spellCheck={false} />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">Statut</label>
                  <select value={status} onChange={event => setStatus(event.target.value as Status)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3">
                    <option value="draft">Brouillon</option>
                    <option value="published">Publié</option>
                    <option value="archived">Archivé</option>
                  </select>
                  <p className="mt-2 text-xs text-slate-500">
                    Une compétence publiée devient consultable publiquement.
                  </p>
                </div>

                <button disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  <Save size={16} /> {saving ? 'Enregistrement...' : 'Enregistrer la compétence'}
                </button>
              </form>
            </>
          ) : (
            <div className="py-16 text-center text-slate-500">
              <BookOpen size={32} className="mx-auto mb-3" />
              Sélectionne une compétence dans la liste.
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default AdminCompetenciesPage
