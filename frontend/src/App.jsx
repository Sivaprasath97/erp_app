import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PageLoader from './components/PageLoader';

// Route-level code splitting: each page is downloaded only when first visited.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Reports = lazy(() => import('./pages/Reports'));
const Analytics = lazy(() => import('./pages/Analytics'));
const ActivityLog = lazy(() => import('./pages/ActivityLog'));
const Settings = lazy(() => import('./pages/Settings'));
const Login = lazy(() => import('./pages/Login'));
const RolesPermissions = lazy(() => import('./pages/RolesPermissions'));
const UsersManagement = lazy(() => import('./pages/UsersManagement'));

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route element={<ProtectedRoute permissions={['viewReports']} />}>
              <Route path="reports" element={<Reports />} />
            </Route>
            <Route element={<ProtectedRoute permissions={['viewAnalytics']} />}>
              <Route path="analytics" element={<Analytics />} />
            </Route>
            <Route element={<ProtectedRoute permissions={['viewActivityLog']} />}>
              <Route path="activity" element={<ActivityLog />} />
            </Route>
            <Route element={<ProtectedRoute permissions={['manageRoles']} />}>
              <Route path="roles" element={<RolesPermissions />} />
            </Route>
            <Route element={<ProtectedRoute permissions={['manageUsers']} />}>
              <Route path="users" element={<UsersManagement />} />
            </Route>
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
