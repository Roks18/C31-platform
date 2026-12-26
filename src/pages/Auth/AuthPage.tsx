import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, LockKeyhole, Mail, UserRound
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabase'

function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const isSignup = location.pathname === '/inscription'
  const isForgot = location.pathname === '/mot-de-passe-oublie'

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isRecovery, setIsRecovery] = useState(false)

  useEffect(() => {
    if (!supabase) return

    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true)
        setError('')
        setSuccess('')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const title = isRecovery
    ? 'Choisir un nouveau mot de passe'
    : isForgot
      ? 'Réinitialiser le mot de passe'
      : isSignup
        ? 'Créer un compte'
        : 'Bienvenue sur C31'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (!supabase && (isForgot || isRecovery)) {
        setError('La connexion à la base de données n’est pas configurée.')
        return
      }

      if (isRecovery && supabase) {
        const { error: updateError } = await supabase.auth.updateUser({ password })

        if (updateError) {
          setError(updateError.message)
          return
        }

        setSuccess('Ton mot de passe a été modifié.')
        setIsRecovery(false)
        navigate('/mon-espace')
        return
      }

      if (isForgot && supabase) {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/connexion`,
        })

        if (resetError) setError(resetError.message)
        else setSuccess('Si cette adresse possède un compte, un e-mail de réinitialisation sera envoyé.')
        return
      }

      if (isSignup && !displayName.trim()) {
        setError('Indique ton nom affiché.')
        return
      }

      const result = isSignup
        ? await signUp(email, password, displayName.trim())
        : await signIn(email, password)

      if (result.error) {
        setError(result.error)
        return
      }

      if (isSignup) {
        setSuccess('Compte créé. Vérifie ta boîte mail pour confirmer ton adresse si nécessaire.')
      } else {
        navigate('/mon-espace')
      }
    } catch {
      setError('Une erreur est survenue. Réessaie.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={16} /> Retour à l’accueil
        </Link>

        <div className="mt-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <LockKeyhole size={23} />
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950">
            {title}
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isRecovery
              ? 'Saisis ton nouveau mot de passe pour terminer la récupération du compte.'
              : isForgot
                ? 'Indique ton adresse e-mail pour recevoir un lien de réinitialisation.'
                : isSignup
                  ? 'Rejoins ton espace personnel et retrouve ta progression.'
                  : 'Connecte-toi pour retrouver tes favoris et ta progression.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {isSignup && !isRecovery && (
            <div>
              <label htmlFor="displayName" className="mb-2 block text-sm font-medium text-slate-700">
                Nom affiché
              </label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  id="displayName"
                  type="text"
                  required
                  maxLength={60}
                  autoComplete="name"
                  value={displayName}
                  onChange={event => setDisplayName(event.target.value)}
                  placeholder="Ton prénom ou pseudonyme"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          )}

          {isForgot && !isRecovery && (
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                Adresse e-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="toi@exemple.fr"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          )}

          {!isForgot && (
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                {isRecovery ? 'Nouveau mot de passe' : 'Mot de passe'}
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={isSignup || isRecovery ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="8 caractères minimum"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Patiente...'
              : isRecovery
                ? 'Enregistrer le nouveau mot de passe'
                : isForgot
                  ? 'Envoyer le lien'
                  : isSignup
                    ? 'Créer mon compte'
                    : 'Me connecter'}
          </button>
        </form>

        {!isForgot && !isRecovery && (
          <div className="mt-5 text-center">
            <Link to="/mot-de-passe-oublie" className="text-sm text-indigo-600 hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
        )}

        <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
          {isForgot || isRecovery ? (
            <Link to="/connexion" className="font-semibold text-indigo-600 hover:underline">
              Retour à la connexion
            </Link>
          ) : isSignup ? (
            <>
              Déjà un compte ?{' '}
              <Link to="/connexion" className="font-semibold text-indigo-600 hover:underline">
                Se connecter
              </Link>
            </>
          ) : (
            <>
              Pas encore de compte ?{' '}
              <Link to="/inscription" className="font-semibold text-indigo-600 hover:underline">
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default AuthPage
