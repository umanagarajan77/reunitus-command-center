import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import Dashboard from '@/routes/Dashboard';
import ReunionPlanning from '@/routes/ReunionPlanning';
import VolunteerManagement from '@/routes/VolunteerManagement';
import MemberDirectory from '@/routes/MemberDirectory';
import Settings from '@/routes/Settings';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="reunion-planning" element={<ReunionPlanning />} />
        <Route path="volunteers" element={<VolunteerManagement />} />
        <Route path="members" element={<MemberDirectory />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;

