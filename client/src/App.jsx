import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute.jsx';

import HomePage from './pages/HomePage.jsx';
import MoviesPage from './pages/MoviesPage.jsx';
import MovieDetailsPage from './pages/MovieDetailsPage.jsx';
import ShowtimesPage from './pages/ShowtimesPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import DashboardPage from './pages/admin/DashboardPage.jsx';
import MoviesAdminPage from './pages/admin/MoviesAdminPage.jsx';
import ShowtimesAdminPage from './pages/admin/ShowtimesAdminPage.jsx';
import ScreensAdminPage from './pages/admin/ScreensAdminPage.jsx';
import BookingsAdminPage from './pages/admin/BookingsAdminPage.jsx';
import UsersAdminPage from './pages/admin/UsersAdminPage.jsx';

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09090d]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CustomCursor />
      <BrowserRouter>
        <Routes>
          {/* Public & Member Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/movies" element={<MoviesPage />} />
            <Route path="/movies/:id" element={<MovieDetailsPage />} />
            <Route path="/showtimes" element={<ShowtimesPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/book/:showtimeId"
              element={
                <ProtectedRoute>
                  <BookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="movies" element={<MoviesAdminPage />} />
            <Route path="showtimes" element={<ShowtimesAdminPage />} />
            <Route path="screens" element={<ScreensAdminPage />} />
            <Route path="bookings" element={<BookingsAdminPage />} />
            <Route path="users" element={<UsersAdminPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

