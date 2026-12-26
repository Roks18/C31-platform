import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Trash2, RefreshCw } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

type Field = {
  name: string
  label: string
  multiline?: boolean
  required?: boolean
  type?: string
}

type ContentConfig = {
  title: string
  table: string
  primary: string
  fields: Field[]
  hasStatus: boolean
}

type ContentRow = {
  id: string
  status?: string
  created_at?: string
  description?: string
} & Record<string, unknown>

type Contribution = {
  id: string
  status: string
  title?: string | null
  contribution_type?: string | null
  content?: string | null
  user_id?: string | null
  created_at?: string | null
}

type Review = {
  id: string
  contribution_id: string
  reviewer_id: string
  decision: string
  comment?: string | null
  created_at?: string | null
}

const configs: Record<string, ContentConfig> = {
  bibliotheque: {
    title: 'Gestion de la bibliothèque',
    table: 'library_items',
    primary: 'title',
    hasStatus: true,
    fields: [
      { name: 'title', label: 'Titre', required: true },
      { name: 'description', label: 'Description', multiline: true },
      { name: 'item_type', label: 'Type (PDF, livre, vidéo, site...)', required: true },
      { name: 'url', label: 'Adresse de la ressource', type: 'url' },
      { name: 'difficulty', label: 'Niveau' },
    ],
  },
  guides: {
    title: 'Gestion des guides',
    table: 'guides',
    primary: 'title',
    hasStatus: true,
    fields: [
      { name: 'title', label: 'Titre', required: true },
      { name: 'slug', label: 'Identifiant URL', required: true },
      { name: 'description', label: 'Résumé', multiline: true },
      { name: 'content', label: 'Contenu Markdown', multiline: true, required: true },
      { name: 'category', label: 'Catégorie' },
      { name: 'difficulty', label: 'Niveau' },
      { name: 'reading_time', label: 'Temps de lecture (minutes)', type: 'number' },
    ],
  },
  glossaire: {
    title: 'Gestion du glossaire',
    table: 'glossary_terms',
    primary: 'term',
    hasStatus: true,
    fields: [
      { name: 'term', label: 'Terme ou acronyme', required: true },
      { name: 'slug', label: 'Identifiant URL', required: true },
      { name: 'definition', label: 'Définition', multiline: true, required: true },
      { name: 'category', label: 'Catégorie' },
    ],
  },
  outils: {
    title: 'Gestion des outils',
    table: 'tools',
    primary: 'name',
    hasStatus: true,
    fields: [
      { name: 'name', label: 'Nom', required: true },
      { name: 'description', label: 'Description', multiline: true },
      { name: 'tool_type', label: 'Type (logiciel, site, laboratoire...)', required: true },
      { name: 'url', label: 'Adresse', type: 'url' },
    ],
  },
}

function emptyForm(config: ContentConfig): Record<string, string> {
  return Object.fromEntries(config.fields.map(field => [field.name, '']))
}

function AdminContentPage() {
  const { section } = useParams()
  const { user, loading: authLoading, isAdmin } = useAuth()
  const config = section ? configs[section] : undefined

  if (authLoading) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Chargement...</main>
  }

  if (!user || !isAdmin) {
    return <main className="mx-auto max-w-3xl px-5 py-12"><h1 className="text-2xl font-bold">Accès réservé</h1></main>
  }

  if (section === 'contributions') {
    return <ContributionModeration />
  }

  if (!config) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Gestionnaire inconnu. <Link to="/administration">Retour</Link></main>
  }

  return <ContentManager key={section} config={config} userId={user.id} />
}

function ContentManager({ config, userId }: { config: ContentConfig; userId: string }) {
  const [items, setItems] = useState<ContentRow[]>([])
  const [form, setForm] = useState<Record<string, string>>(() => emptyForm(config))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!supabase) return

    let cancelled = false

    supabase
      .from(config.table)
      .select('*')
      .then(({ data, error: queryError }) => {
        if (cancelled) return

        if (queryError) setError(queryError.message)
        else setItems(((data || []) as ContentRow[]).sort((a, b) =>
          String(b.created_at || '').localeCompare(String(a.created_at || '')),
        ))

        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [config, version])

  function reload() {
    setVersion(current => current + 1)
  }

  function refresh() {
    setLoading(Boolean(supabase))
    setError('')
    reload()
  }

  function editItem(item: ContentRow) {
    setEditingId(String(item.id))
    setForm(Object.fromEntries(
      config.fields.map(field => [field.name, String(item[field.name] ?? '')]),
    ))
    setMessage('')
    setError('')
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return

    setSaving(true)
    setMessage('')
    setError('')

    const values: Record<string, unknown> = { ...form }
    for (const field of config.fields) {
      if (field.type === 'number') {
        values[field.name] = form[field.name] ? Number(form[field.name]) : null
      }
    }

    if (!editingId) {
      values.status = 'draft'
      if (config.table === 'library_items' || config.table === 'guides') values.created_by = userId
    }

    const result = editingId
      ? await supabase.from(config.table).update(values).eq('id', editingId)
      : await supabase.from(config.table).insert(values)

    if (result.error) {
      setError(result.error.message)
    } else {
      setMessage(editingId ? 'Contenu modifié.' : 'Contenu créé en brouillon.')
      setEditingId(null)
      setForm(emptyForm(config))
      reload()
    }

    setSaving(false)
  }

  async function changeStatus(item: ContentRow, status: string) {
    if (!supabase) return
    const { error: updateError } = await supabase
      .from(config.table)
      .update({ status })
      .eq('id', item.id)

    if (updateError) setError(updateError.message)
    else {
      setMessage(`Statut modifié : ${status}.`)
      reload()
    }
  }

  async function deleteItem(item: ContentRow) {
    if (!supabase) return
    const label = String(item[config.primary] || 'ce contenu')
    if (!window.confirm(`Supprimer définitivement « ${label} » ?`)) return

    const { error: deleteError } = await supabase
      .from(config.table)
      .delete()
      .eq('id', item.id)

    if (deleteError) setError(deleteError.message)
    else {
      setMessage('Contenu supprimé.')
      if (editingId === item.id) {
        setEditingId(null)
        setForm(emptyForm(config))
      }
      reload()
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Chargement...</main>
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <Link to="/administration" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
        <ArrowLeft size={16} /> Centre d'administration
      </Link>

      <header className="mb-8 mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{config.title}</h1>
          <p className="mt-2 text-sm text-slate-600">{items.length} contenu(s) enregistré(s).</p>
        </div>
        <button onClick={refresh} className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold">
          <RefreshCw size={16} /> Actualiser
        </button>
      </header>

      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-2xl border bg-white p-6">
          <h2 className="mb-5 text-xl font-bold">{editingId ? 'Modifier le contenu' : 'Ajouter un contenu'}</h2>
          <form onSubmit={saveItem} className="space-y-4">
            {config.fields.map(field => (
              <div key={field.name}>
                <label className="mb-1 block text-sm font-medium">{field.label}</label>
                {field.multiline ? (
                  <textarea
                    required={field.required}
                    rows={field.name === 'content' ? 14 : 4}
                    value={form[field.name] || ''}
                    onChange={event => setForm(current => ({ ...current, [field.name]: event.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                  />
                ) : (
                  <input
                    required={field.required}
                    type={field.type || 'text'}
                    value={form[field.name] || ''}
                    onChange={event => setForm(current => ({ ...current, [field.name]: event.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3"
                  />
                )}
              </div>
            ))}
            <p className="text-xs text-slate-500">Les nouveaux contenus sont enregistrés en brouillon.</p>
            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
                <Save size={16} /> {saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Créer en brouillon'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm(config)) }} className="rounded-xl border px-5 py-3 text-sm">
                  Annuler
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="mb-5 text-xl font-bold">Contenus existants</h2>
          {items.length === 0 && <p className="text-sm text-slate-500">Aucun contenu pour le moment.</p>}
          <div className="space-y-3">
            {items.map(item => (
              <article key={item.id} className="rounded-xl border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{String(item[config.primary] || 'Sans titre')}</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.status || 'Statut non défini'}</p>
                    {item.description && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.description}</p>}
                  </div>
                  <button onClick={() => editItem(item)} className="text-sm font-semibold text-indigo-600">Modifier</button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {item.status !== 'published' && (
                    <button onClick={() => changeStatus(item, 'published')} className="rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white">Publier</button>
                  )}
                  {item.status !== 'draft' && (
                    <button onClick={() => changeStatus(item, 'draft')} className="rounded-lg border px-3 py-2 text-xs">Brouillon</button>
                  )}
                  {item.status !== 'archived' && (
                    <button onClick={() => changeStatus(item, 'archived')} className="rounded-lg border px-3 py-2 text-xs">Archiver</button>
                  )}
                  <button onClick={() => deleteItem(item)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs text-red-700">
                    <Trash2 size={13} /> Supprimer
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

function ContributionModeration() {
  const { user } = useAuth()
  const [items, setItems] = useState<Contribution[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [comments, setComments] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState('')
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [error, setError] = useState(() => supabase ? '' : 'Supabase n’est pas configuré.')
  const [message, setMessage] = useState('')

  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!supabase) return

    let cancelled = false

    Promise.all([
      supabase.from('contributions').select('*').order('created_at', { ascending: false }),
      supabase.from('contribution_reviews').select('*').order('created_at', { ascending: false }),
    ]).then(([contributionsResult, reviewsResult]) => {
      if (cancelled) return

      if (contributionsResult.error) {
        setError(contributionsResult.error.message)
      } else {
        setItems((contributionsResult.data || []) as Contribution[])
      }

      if (reviewsResult.error) {
        setError(previous => previous || `Historique indisponible : ${reviewsResult.error.message}`)
      } else {
        setReviews((reviewsResult.data || []) as Review[])
      }

      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [version])

  function reload() {
    setVersion(current => current + 1)
  }

  async function decide(item: Contribution, status: 'approved' | 'rejected') {
    if (!supabase || !user || busyId) return

    setError('')
    setMessage('')
    setBusyId(item.id)

    const comment = (comments[item.id] || '').trim()

    const { data: review, error: reviewError } = await supabase
      .from('contribution_reviews')
      .insert({
        contribution_id: item.id,
        reviewer_id: user.id,
        decision: status,
        comment: comment || null
      })
      .select('id')
      .single()

    if (reviewError || !review) {
      setError(reviewError?.message || 'Impossible d’enregistrer la décision.')
      setBusyId('')
      return
    }

    const { data: updated, error: updateError } = await supabase
      .from('contributions')
      .update({ status })
      .eq('id', item.id)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle()

    if (updateError || !updated) {
      const { error: rollbackError } = await supabase
        .from('contribution_reviews')
        .delete()
        .eq('id', review.id)

      setError(
        updateError?.message ||
        (rollbackError
          ? 'La contribution a changé de statut. L’annulation de la décision a échoué.'
          : 'Cette contribution a déjà été modérée.')
      )
      setBusyId('')
      reload()
      return
    }

    setMessage(status === 'approved'
      ? 'Contribution approuvée et décision enregistrée.'
      : 'Contribution refusée et décision enregistrée.')

    setComments(previous => ({ ...previous, [item.id]: '' }))
    setBusyId('')
    reload()
  }

  if (loading) {
    return <main className="mx-auto max-w-7xl px-5 py-12">Chargement des contributions...</main>
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <Link to="/administration" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
        <ArrowLeft size={16} /> Centre d'administration
      </Link>

      <h1 className="mb-2 mt-5 text-3xl font-bold">Modération des contributions</h1>
      <p className="mb-6 text-sm text-slate-600">
        {items.filter(item => item.status === 'pending').length} contribution(s) en attente.
      </p>

      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {items.length === 0 && (
        <p className="rounded-xl border bg-white p-6 text-sm text-slate-500">
          Aucune contribution enregistrée.
        </p>
      )}

      <div className="space-y-4">
        {items.map(item => {
          const itemReviews = reviews.filter(review => review.contribution_id === item.id)

          return (
            <article key={item.id} className="rounded-2xl border bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{item.title || `Contribution #${String(item.id).slice(0, 8)}`}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{item.status}</span>
              </div>

              {item.contribution_type && (
                <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{item.contribution_type}</p>
              )}

              {item.content && (
                <div className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm">
                  {item.content}
                </div>
              )}

              <p className="mt-3 text-xs text-slate-500">
                Auteur : {item.user_id || 'Non renseigné'}
                {item.created_at ? ` · ${new Date(item.created_at).toLocaleString('fr-FR')}` : ''}
              </p>

              {itemReviews.length > 0 && (
                <div className="mt-4 border-t pt-4">
                  <h2 className="mb-2 text-sm font-semibold">Historique des décisions</h2>
                  <div className="space-y-2">
                    {itemReviews.map(review => (
                      <div key={review.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                        <p className="font-medium">
                          {review.decision === 'approved' ? 'Approuvée' : 'Refusée'}
                          {' · '} {review.reviewer_id}
                        </p>
                        {review.comment && <p className="mt-1 whitespace-pre-wrap">{review.comment}</p>}
                        {review.created_at && (
                          <p className="mt-1 text-xs text-slate-500">
                            {new Date(review.created_at).toLocaleString('fr-FR')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.status === 'pending' && (
                <div className="mt-4 space-y-3">
                  <textarea
                    value={comments[item.id] || ''}
                    onChange={event => setComments(previous => ({ ...previous, [item.id]: event.target.value }))}
                    maxLength={2000}
                    rows={3}
                    placeholder="Commentaire facultatif pour l’étudiant..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                  />

                  <div className="flex flex-wrap gap-3">
                    <button
                      disabled={busyId !== ''}
                      onClick={() => void decide(item, 'approved')}
                      className="rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {busyId === item.id ? 'Enregistrement...' : 'Approuver'}
                    </button>
                    <button
                      disabled={busyId !== ''}
                      onClick={() => void decide(item, 'rejected')}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
                    >
                      Refuser
                    </button>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}
export default AdminContentPage
