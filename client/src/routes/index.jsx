import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

// Public pages
import HomePage from '../pages/public/HomePage';
import HospitalsPage from '../pages/public/HospitalsPage';
import HospitalDetailPage from '../pages/public/HospitalDetailPage';
import DoctorsPage from '../pages/public/DoctorsPage';
import DoctorDetailPage from '../pages/public/DoctorDetailPage';
import PharmaciesPage from '../pages/public/PharmaciesPage';
import AmbulancesPage from '../pages/public/AmbulancesPage';
import EmergencyPage from '../pages/public/EmergencyPage';
import SearchPage from '../pages/public/SearchPage';

// Auth pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';

// User pages
import ProfilePage from '../pages/user/ProfilePage';
import MyAppointmentsPage from '../pages/user/MyAppointmentsPage';
import BookAppointmentPage from '../pages/user/BookAppointmentPage';
import AppointmentDetailPage from '../pages/user/AppointmentDetailPage';
import ContributePage from '../pages/user/ContributePage';
import MyContributionsPage from '../pages/user/MyContributionsPage';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminHospitalsPage from '../pages/admin/AdminHospitalsPage';
import AdminDoctorsPage from '../pages/admin/AdminDoctorsPage';
import AdminPharmaciesPage from '../pages/admin/AdminPharmaciesPage';
import AdminAmbulancesPage from '../pages/admin/AdminAmbulancesPage';
import AdminAppointmentsPage from '../pages/admin/AdminAppointmentsPage';
import AdminContributionsPage from '../pages/admin/AdminContributionsPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminEmergencyPage from '../pages/admin/AdminEmergencyPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'hospitals', element: <HospitalsPage /> },
      { path: 'hospitals/:id', element: <HospitalDetailPage /> },
      { path: 'doctors', element: <DoctorsPage /> },
      { path: 'doctors/:id', element: <DoctorDetailPage /> },
      { path: 'pharmacies', element: <PharmaciesPage /> },
      { path: 'ambulances', element: <AmbulancesPage /> },
      { path: 'emergency', element: <EmergencyPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      {
        path: 'appointments/book/:doctorId?',
        element: <ProtectedRoute><BookAppointmentPage /></ProtectedRoute>,
      },
      {
        path: 'appointments/my',
        element: <ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>,
      },
      {
        path: 'appointments/:id',
        element: <ProtectedRoute><AppointmentDetailPage /></ProtectedRoute>,
      },
      {
        path: 'profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
      {
        path: 'contribute',
        element: <ProtectedRoute><ContributePage /></ProtectedRoute>,
      },
      {
        path: 'contributions/my',
        element: <ProtectedRoute><MyContributionsPage /></ProtectedRoute>,
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'hospitals', element: <AdminHospitalsPage /> },
      { path: 'doctors', element: <AdminDoctorsPage /> },
      { path: 'pharmacies', element: <AdminPharmaciesPage /> },
      { path: 'ambulances', element: <AdminAmbulancesPage /> },
      { path: 'appointments', element: <AdminAppointmentsPage /> },
      { path: 'contributions', element: <AdminContributionsPage /> },
      { path: 'reviews', element: <AdminReviewsPage /> },
      { path: 'emergency', element: <AdminEmergencyPage /> },
    ],
  },
]);

const AppRoutes = () => <RouterProvider router={router} />;
export default AppRoutes;
