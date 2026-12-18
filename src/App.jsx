import { Navigate, Route, Routes, useLocation, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth } from './context/AuthContext.jsx'
import { StudentProvider } from './context/StudentContext.jsx'
import Landing from './pages/Landing.jsx'
import Auth from './pages/Auth.jsx'
import Test from './pages/Test.jsx'
import DashboardLayout from './pages/dashboard/DashboardLayout.jsx'
import Overview from './pages/dashboard/Overview.jsx'
import Careers from './pages/dashboard/Careers.jsx'
import SkillGap from './pages/dashboard/SkillGap.jsx'
import Roadmap from './pages/dashboard/Roadmap.jsx'
import Profile from './pages/dashboard/Profile.jsx'
import Spinner from './components/Spinner.jsx'

function Private() {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Spinner full />
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return <StudentProvider><Outlet /></StudentProvider>
}

function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => { if (!hash) window.scrollTo(0, 0) }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/signup" element={<Auth mode="signup" />} />
        <Route path="/reset" element={<Auth mode="reset" />} />
        <Route element={<Private />}>
          <Route path="/test" element={<Test />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="careers" element={<Careers />} />
            <Route path="skill-gap" element={<SkillGap />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
