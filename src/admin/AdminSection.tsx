import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthProvider } from './AdminAuth';
import AdminClubFormPage from './ClubForm';
import AdminClubsListPage from './ClubsList';
import AdminDashboardPage from './Dashboard';
import AdminEventFormPage from './EventForm';
import AdminEventsListPage from './EventsList';
import AdminLoginPage from './Login';

export default function AdminSection() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route index element={<AdminDashboardPage />} />
        <Route path="events" element={<AdminEventsListPage />} />
        <Route path="events/new" element={<AdminEventFormPage />} />
        <Route path="events/:id" element={<AdminEventFormPage />} />
        <Route path="clubs" element={<AdminClubsListPage />} />
        <Route path="clubs/new" element={<AdminClubFormPage />} />
        <Route path="clubs/:id" element={<AdminClubFormPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
}
