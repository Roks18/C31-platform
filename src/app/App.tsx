import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'

const HomePage = lazy(() => import('../pages/Home/HomePage'))
const SearchPage = lazy(() => import('../pages/Search/SearchPage'))
const ModulePage = lazy(() => import('../pages/Modules/ModulePage'))
const LearnPage = lazy(() => import('../pages/Learning/LearnPage'))
const LearnCoursePage = lazy(() => import('../pages/Learning/LearnCoursePage'))
const ProgrammePage = lazy(() => import('../pages/Modules/ProgrammePage'))
const ProjectDetailPage = lazy(() => import('../pages/Modules/ProjectDetailPage'))
const MySpacePage = lazy(() => import('../pages/Modules/MySpacePage'))
const AdminCoursesPage = lazy(() => import('../pages/Admin/AdminCoursesPage'))
const AdminExercisesPage = lazy(() => import('../pages/Admin/AdminExercisesPage'))
const AdminCompetenciesPage = lazy(() => import('../pages/Admin/AdminCompetenciesPage'))
const AdminDashboardPage = lazy(() => import('../pages/Admin/AdminDashboardPage'))
const AdminContentPage = lazy(() => import('../pages/Admin/AdminContentPage'))
const AuthPage = lazy(() => import('../pages/Auth/AuthPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
            Chargement de C31 Platform...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route element={<AppLayout />}>
            <Route path="/programme" element={<ProgrammePage />} />
            <Route path="/programme/projet/:projectId" element={<ProjectDetailPage />} />
            <Route path="/apprendre" element={<LearnPage />} />
            <Route path="/apprendre/:courseId" element={<LearnCoursePage />} />
            <Route path="/recherche" element={<SearchPage />} />
            <Route path="/bibliotheque" element={<ModulePage />} />
            <Route path="/explorer" element={<ModulePage />} />
            <Route path="/comprendre" element={<ModulePage />} />
            <Route path="/entraide" element={<ModulePage />} />
            <Route path="/contributions" element={<ModulePage />} />
            <Route path="/mon-espace" element={<MySpacePage />} />

            <Route path="/administration" element={<AdminDashboardPage />} />
            <Route path="/administration/cours" element={<AdminCoursesPage />} />
            <Route path="/administration/exercices" element={<AdminExercisesPage />} />
            <Route path="/administration/competences" element={<AdminCompetenciesPage />} />
            <Route path="/administration/:section" element={<AdminContentPage />} />

            <Route path="/connexion" element={<AuthPage />} />
            <Route path="/inscription" element={<AuthPage />} />
            <Route path="/mot-de-passe-oublie" element={<AuthPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
