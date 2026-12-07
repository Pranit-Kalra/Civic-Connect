// ProtectedRoute Component
// Guards routes by verifying authentication (currentUser) and role-based authorization (allowedRoles).

import { Navigate, Outlet } from 'react-router-dom';

const ROLE_DASHBOARDS = {
  citizen: '/citizen/dashboard',
  resolver: '/resolver/dashboard',
  admin: '/admin/dashboard',
};

function ProtectedRoute({ currentUser, allowedRoles = [], children }) {
  // 1. Redirect unauthenticated users to the Login page
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // 2. Redirect logged-in users with an unauthorized role to their own dashboard
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    const fallbackDashboard = ROLE_DASHBOARDS[currentUser.role] || '/login';
    return <Navigate to={fallbackDashboard} replace />;
  }

  // 3. Authenticated and authorized: render wrapped children or nested route outlet
  return children ? children : <Outlet />;
}

export default ProtectedRoute;
