import { BrowserRouter, Route, Routes } from 'react-router-dom'
import HomePage from '../pages/Home/HomePage'
import AppLayout from '../components/layout/AppLayout'
import ModulePage from '../pages/Modules/ModulePage'
import LearnPage from '../pages/Learning/LearnPage'
import LearnCoursePage from '../pages/Learning/LearnCoursePage'
import ProgrammePage from '../pages/Modules/ProgrammePage'
import ProjectDetailPage from '../pages/Modules/ProjectDetailPage'
import MySpacePage from '../pages/Modules/MySpacePage'
import AdminCoursesPage from '../pages/Admin/AdminCoursesPage'
import AdminDashboardPage from '../pages/Admin/AdminDashboardPage'
import AdminContentPage from '../pages/Admin/AdminContentPage'
import AuthPage from '../pages/Auth/AuthPage'
import NotFoundPage from '../pages/NotFoundPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />

        <Route element={<AppLayout />}>
          <Route path="/programme" element={<ProgrammePage />} />
          <Route path="/programme/projet/:projectId" element={<ProjectDetailPage />} />
          <Route path="/apprendre" element={<LearnPage />} />
          <Route path="/apprendre/:courseId" element={<LearnCoursePage />} />
          <Route path="/bibliotheque" element={<ModulePage />} />
          <Route path="/explorer" element={<ModulePage />} />
          <Route path="/comprendre" element={<ModulePage />} />
          <Route path="/entraide" element={<ModulePage />} />
          <Route path="/contributions" element={<ModulePage />} />
          <Route path="/mon-espace" element={<MySpacePage />} />

          <Route path="/administration" element={<AdminDashboardPage />} />
          <Route path="/administration/cours" element={<AdminCoursesPage />} />
          <Route path="/administration/:section" element={<AdminContentPage />} />

          <Route path="/connexion" element={<AuthPage />} />
          <Route path="/inscription" element={<AuthPage />} />
          <Route path="/mot-de-passe-oublie" element={<AuthPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
