import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './layout/AppLayout.jsx'
import { ProtectedRoute } from './routes/ProtectedRoute.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { StudentDashboardPage } from './pages/StudentDashboardPage.jsx'
import { StudentsPage } from './pages/StudentsPage.jsx'
import { StudentDetailPage } from './pages/StudentDetailPage.jsx'
import { ExamsPage } from './pages/ExamsPage.jsx'
import { AIInsightsPage } from './pages/AIInsightsPage.jsx'
import { useAuth } from './context/AuthContext.jsx'

function NotFoundPage() {
  return (
    <div className="surface-card mx-auto mt-20 max-w-lg p-8 text-center">
      <h1 className="text-2xl font-semibold dark:text-slate-100">Page not found</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">The page you are looking for does not exist.</p>
    </div>
  )
}

function RootRedirect() {
  const { user } = useAuth()
  if (user?.role === 'student') return <Navigate to="/my-dashboard" replace />
  return <Navigate to="/dashboard" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/my-dashboard" element={<StudentDashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/students/:id" element={<StudentDetailPage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/ai-insights" element={<AIInsightsPage />} />
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
