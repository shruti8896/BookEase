import { Route, Routes } from 'react-router'
import PageLayout from './components/layout/PageLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import ServicesPage from './pages/ServicesPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import BookPage from './pages/BookPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import AdvisorPage from './pages/AdvisorPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Route guards (ProtectedRoute / GuestRoute) are added with real authentication in Phase 5.
function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="book" element={<BookPage />} />
        <Route path="my-appointments" element={<MyAppointmentsPage />} />
        <Route path="advisor" element={<AdvisorPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
