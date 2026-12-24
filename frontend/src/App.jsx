import { Route, Routes } from 'react-router'
import PageLayout from './components/layout/PageLayout.jsx'
import RequireAuth from './components/routing/RequireAuth.jsx'
import GuestOnly from './components/routing/GuestOnly.jsx'
import HomePage from './pages/HomePage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import BookPage from './pages/BookPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import AdvisorPage from './pages/AdvisorPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import AdminLayout from './components/admin/AdminLayout.jsx'
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx'
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage.jsx'
import AdminServicesPage from './pages/admin/AdminServicesPage.jsx'
import AdminSlotsPage from './pages/admin/AdminSlotsPage.jsx'

// Route guards only improve the experience. The backend enforces login and roles itself.
// Admin pages use their own layout (sidebar + header) instead of the public PageLayout.
function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="advisor" element={<AdvisorPage />} />

        <Route element={<GuestOnly />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route element={<RequireAuth role="customer" />}>
          <Route path="book" element={<BookPage />} />
          <Route path="my-appointments" element={<MyAppointmentsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="admin" element={<RequireAuth role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="appointments" element={<AdminAppointmentsPage />} />
          <Route path="services" element={<AdminServicesPage />} />
          <Route path="slots" element={<AdminSlotsPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
