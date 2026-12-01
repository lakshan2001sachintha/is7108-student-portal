import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './context/AuthContext'
import { homePathFor } from './utils/routes'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './components/layout/AppLayout'
import { FullScreenLoader } from './components/ui/States'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import ComingSoon from './pages/ComingSoon'
import Dashboard from './pages/student/Dashboard'
import Profile from './pages/student/Profile'
import Courses from './pages/student/Courses'
import Library from './pages/student/Library'
import Announcements from './pages/student/Announcements'
import Requests from './pages/student/Requests'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageStudents from './pages/admin/ManageStudents'

function HomeRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  return <Navigate to={user ? homePathFor(user) : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Student */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/library" element={<Library />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/requests" element={<Requests />} />
          </Route>

          {/* Admin */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<ManageStudents />} />
            <Route path="/admin/courses" element={<ComingSoon title="Manage Courses" />} />
            <Route path="/admin/announcements" element={<ComingSoon title="Manage Announcements" />} />
            <Route path="/admin/requests" element={<ComingSoon title="Manage Requests" />} />
          </Route>

          {/* Both */}
          <Route path="/services" element={<ComingSoon title="Service Registry" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  )
}
