import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-8 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-4 text-slate-600">Cette page n'existe pas.</p>
      <Link to="/" className="mt-6 font-semibold text-indigo-600">
        Retour à l'accueil
      </Link>
    </main>
  )
}

export default NotFoundPage
