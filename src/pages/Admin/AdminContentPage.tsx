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

function AdminContentPage() {
  const { section } = useParams()
  const { user, loading: authLoading, isAdmin } = useAuth()
  const config = section ? configs[section] : undefined

  const [items, setItems] = useState<Record<string, any>[]>([])
  const [form, setForm] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function emptyForm() {
    return Object.fromEntries((config?.fields || []).map(field => [field.name, '']))
  }

  async function loadItems() {
    if (!supabase || !config) return
    setLoading(true)
    setError('')

    const { data, error: queryError } = await (supabase as any)
      .from(config.table)
      .select('*')

    if (queryError) setError(queryError.message)
    else setItems((data || []).sort((a: any, b: any) =>
      String(b.created_at || '').localeCompare(String(a.created_at || '')),
    ))

    setLoading(false)
  }

  useEffect(() => {
    if (isAdmin && config) {
      setForm(emptyForm())
      loadItems()
    } else {
      setLoading(false)
    }
  }, [section, isAdmin])

  function editItem(item: Record<string, any>) {
    if (!config) return
    setEditingId(String(item.id))
    setForm(Object.fromEntries(
      config.fields.map(field => [field.name, String(item[field.name] ?? '')]),
    ))
    setMessage('')
    setError('')
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !config || !user) return

    setSaving(true)
    setMessage('')
    setError('')

    const values: Record<string, any> = { ...form }
    for (const field of config.fields) {
      if (field.type === 'number') {
        values[field.name] = form[field.name] ? Number(form[field.name]) : null
      }
    }

    if (!editingId) {
      values.status = 'draft'
      values.created_by = user.id
    }

    const result = editingId
      ? await (supabase as any).from(config.table).update(values).eq('id', editingId)
      : await (supabase as any).from(config.table).insert(values)

    if (result.error) {
      setError(result.error.message)
    } else {
      setMessage(editingId ? 'Contenu modifié.' : 'Contenu créé en brouillon.')
      setEditingId(null)
      setForm(emptyForm())
      await loadItems()
    }

    setSaving(false)
  }

  async function changeStatus(item: Record<string, any>, status: string) {
    if (!supabase || !config) return
    const { error: updateError } = await (supabase as any)
      .from(config.table)
      .update({ status })
      .eq('id', item.id)

    if (updateError) setError(updateError.message)
    else {
      setMessage(`Statut modifié : ${status}.`)
      await loadItems()
    }
  }

  async function deleteItem(item: Record<string, any>) {
    if (!supabase || !config) return
    const label = String(item[config.primary] || 'ce contenu')
    if (!window.confirm(`Supprimer définitivement « ${label} » ?`)) return

    const { error: deleteError } = await (supabase as any)
      .from(config.table)
      .delete()
      .eq('id', item.id)

    if (deleteError) setError(deleteError.message)
    else {
      setMessage('Contenu supprimé.')
      if (editingId === item.id) {
        setEditingId(null)
        setForm(emptyForm())
      }
      await loadItems()
    }
  }

  if (authLoading || loading) {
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
        <button onClick={loadItems} className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold">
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
                <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm()) }} className="rounded-xl border px-5 py-3 text-sm">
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
  const [items, setItems] = useState<Record<string, any>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    if (!supabase) return
    setLoading(true)
    const { data, error: queryError } = await supabase
      .from('contributions')
      .select('*')
      .order('created_at', { ascending: false })

    if (queryError) setError(queryError.message)
    else setItems((data || []) as Record<string, any>[])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function decide(item: Record<string, any>, status: 'approved' | 'rejected') {
    if (!supabase) return
    const { error: updateError } = await supabase
      .from('contributions')
      .update({ status })
      .eq('id', item.id)

    if (updateError) setError(updateError.message)
    else {
      setMessage(status === 'approved' ? 'Contribution approuvée.' : 'Contribution refusée.')
      await load()
    }
  }

  if (loading) return <main className="mx-auto max-w-7xl px-5 py-12">Chargement des contributions...</main>

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <Link to="/administration" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
        <ArrowLeft size={16} /> Centre d'administration
      </Link>
      <h1 className="mb-2 mt-5 text-3xl font-bold">Modération des contributions</h1>
      <p className="mb-6 text-sm text-slate-600">{items.filter(item => item.status === 'pending').length} contribution(s) en attente.</p>
      {message && <p role="status" className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {items.length === 0 && <p className="rounded-xl border bg-white p-6 text-sm text-slate-500">Aucune contribution enregistrée.</p>}
      <div className="space-y-4">
        {items.map(item => (
          <article key={item.id} className="rounded-2xl border bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold">Contribution #{String(item.id).slice(0, 8)}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{item.status}</span>
            </div>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-xs">{JSON.stringify(item, null, 2)}</pre>
            {item.status === 'pending' && (
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={() => decide(item, 'approved')} className="rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white">Approuver</button>
                <button onClick={() => decide(item, 'rejected')} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700">Refuser</button>
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  )
}

export default AdminContentPage

