import { Link, Outlet, useLocation } from 'react-router-dom'
import {
  Code2, Home, BookOpen, GraduationCap, Library,
  Compass, Brain, Search, MessageCircle, Users, User,
  LogOut, LogIn, ShieldCheck
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const navigation = [
  { label: 'Accueil', path: '/', icon: Home },
  { label: 'Programme', path: '/programme', icon: GraduationCap },
  { label: 'Apprendre', path: '/apprendre', icon: BookOpen },
  { label: 'Recherche', path: '/recherche', icon: Search },
  { label: 'Bibliothèque', path: '/bibliotheque', icon: Library },
  { label: 'Explorer', path: '/explorer', icon: Compass },
  { label: 'Comprendre', path: '/comprendre', icon: Brain },
  { label: 'Entraide', path: '/entraide', icon: MessageCircle },
  { label: 'Contributions', path: '/contributions', icon: Users },
  { label: 'Mon espace', path: '/mon-espace', icon: User },
]

function AppLayout() {
  const location = useLocation()
  const { user, loading, signOut, isAdmin } = useAuth()

  async function handleSignOut() {
    const result = await signOut()

    if (result.error) {
      window.alert(`Impossible de se déconnecter : ${result.error}`)
    }
  }

  const visibleNavigation = [
    ...navigation.filter(item => item.path !== '/'),
    ...(isAdmin
      ? [{ label: 'Administration', path: '/administration', icon: ShieldCheck }]
      : []),
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-5 py-3">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
              <Code2 size={22} />
            </span>
            <span>
              <span className="block text-lg font-bold">
                C31<span className="text-indigo-600">.</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Communauté d'apprentissage
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            {!loading && !user && (
              <>
                <Link
                  to="/connexion"
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <LogIn size={16} />
                  Connexion
                </Link>
                <Link
                  to="/inscription"
                  className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Créer un compte
                </Link>
              </>
            )}

            {!loading && user && (
              <>
                <Link
                  to="/mon-espace"
                  className="hidden max-w-48 truncate text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block"
                >
                  {user.email}
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <LogOut size={16} />
                  Déconnexion
                </button>
              </>
            )}
          </div>
        </div>

        <nav className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-4 pb-2">
          {visibleNavigation.map(item => {
            const Icon = item.icon
            const active =
              location.pathname === item.path ||
              (item.path === '/programme' && location.pathname.startsWith('/programme/')) ||
              (item.path === '/administration' && location.pathname.startsWith('/administration'))

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </header>

      <Outlet />

      <footer className="mt-20 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-6 py-7 text-sm text-slate-500 sm:flex-row">
          <p className="font-semibold text-slate-700">
            C31<span className="text-indigo-600">.</span>
          </p>
          <p>Une plateforme collaborative pour apprendre et avancer ensemble.</p>
        </div>
      </footer>
    </div>
  )
}

export default AppLayout



