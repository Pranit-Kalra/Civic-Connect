// App.jsx — Central State Management & React Router Setup
// Demonstrates lifting state up (useState), passing state & handlers down as props, and basic React Router navigation.

import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import Mock Data
import { 
  initialDepartments, 
  initialResolvers, 
  initialUsers, 
  initialIssues 
} from './data/mockData';

// Import Shared Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Public Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

// Import Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import ReportIssue from './pages/citizen/ReportIssue';
import MyIssues from './pages/citizen/MyIssues';
import IssueDetails from './pages/citizen/IssueDetails';

// Import Resolver Pages
import ResolverDashboard from './pages/resolver/ResolverDashboard';
import AssignedIssues from './pages/resolver/AssignedIssues';
import ResolverIssueDetails from './pages/resolver/ResolverIssueDetails';

// Import Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageIssues from './pages/admin/ManageIssues';
import ManageUsers from './pages/admin/ManageUsers';
import ManageResolvers from './pages/admin/ManageResolvers';
import ManageDepartments from './pages/admin/ManageDepartments';

// Dashboard Layout Wrapper component that renders Sidebar + Body content
function DashboardLayout({ children, role }) {
  return (
    <div className="dashboard-layout">
      <Sidebar role={role} />
      <div className="dashboard-body">
        {children}
      </div>
    </div>
  );
}

const AUTH_STORAGE_KEY = 'civicconnect_current_user';
const VALID_ROLES = ['citizen', 'resolver', 'admin'];

const getStoredUser = () => {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    if (parsed && typeof parsed === 'object' && VALID_ROLES.includes(parsed.role)) {
      return parsed;
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

function App() {
  // 1. Central React State (Simulating Database in memory)
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [issues, setIssues] = useState(initialIssues);
  const [resolvers, setResolvers] = useState(initialResolvers);
  const [users, setUsers] = useState(initialUsers);
  const [departments, setDepartments] = useState(initialDepartments);

  // Sync auth state across browser tabs when localStorage changes
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === AUTH_STORAGE_KEY) {
        setCurrentUser(getStoredUser());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 2. State Mutation Handler Functions (passed down to child pages via PROPS)
  
  // Login & Logout Handlers
  const handleLogin = (userObj) => {
    setCurrentUser(userObj);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userObj));
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  // Add new issue submitted by Citizen
  const handleAddIssue = (newIssue) => {
    setIssues((prevIssues) => [newIssue, ...prevIssues]);
  };

  // Update status & resolution details (used by Resolver & Admin)
  const handleUpdateStatus = (issueId, newStatus, resolutionNote = '') => {
    setIssues((prevIssues) =>
      prevIssues.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            status: newStatus,
            resolutionNote: resolutionNote !== '' ? resolutionNote : issue.resolutionNote
          };
        }
        return issue;
      })
    );
  };

  // Assign issue to a resolver (used by Admin)
  const handleAssignResolver = (issueId, resolverName, resolverId) => {
    setIssues((prevIssues) =>
      prevIssues.map((issue) => {
        if (issue.id === issueId) {
          return {
            ...issue,
            assignedTo: resolverName,
            resolverId: resolverId,
            status: issue.status === 'Pending' && resolverName ? 'Assigned' : issue.status
          };
        }
        return issue;
      })
    );
  };

  // Add new user (Citizen registration)
  const handleAddUser = (newUser) => {
    setUsers((prevUsers) => [...prevUsers, newUser]);
  };

  // Add new resolver (Admin management)
  const handleAddResolver = (newResolver) => {
    setResolvers((prevResolvers) => [...prevResolvers, newResolver]);
    setUsers((prevUsers) => [...prevUsers, newResolver]);
  };

  // Add new department (Admin management)
  const handleAddDepartment = (newDepartment) => {
    setDepartments((prev) => [...prev, newDepartment]);
  };

  return (
    <div className="app-container">
      {/* Navbar rendered on all pages */}
      <Navbar currentUser={currentUser} onLogout={handleLogout} />

      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route 
            path="/login" 
            element={<Login onLogin={handleLogin} initialUsers={users} />} 
          />
          <Route 
            path="/register" 
            element={<Register onLogin={handleLogin} onAddUser={handleAddUser} />} 
          />

          {/* Citizen Routes */}
          <Route element={<ProtectedRoute currentUser={currentUser} allowedRoles={['citizen']} />}>
            <Route 
              path="/citizen/dashboard" 
              element={
                <DashboardLayout role="citizen">
                  <CitizenDashboard issues={issues} currentUser={currentUser} />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/citizen/report" 
              element={
                <DashboardLayout role="citizen">
                  <ReportIssue onAddIssue={handleAddIssue} currentUser={currentUser} />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/citizen/issues" 
              element={
                <DashboardLayout role="citizen">
                  <MyIssues issues={issues} currentUser={currentUser} />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/citizen/issues/:id" 
              element={
                <DashboardLayout role="citizen">
                  <IssueDetails issues={issues} />
                </DashboardLayout>
              } 
            />
          </Route>

          {/* Resolver Routes */}
          <Route element={<ProtectedRoute currentUser={currentUser} allowedRoles={['resolver']} />}>
            <Route 
              path="/resolver/dashboard" 
              element={
                <DashboardLayout role="resolver">
                  <ResolverDashboard 
                    issues={issues} 
                    currentUser={currentUser} 
                  />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/resolver/issues" 
              element={
                <DashboardLayout role="resolver">
                  <AssignedIssues 
                    issues={issues} 
                    currentUser={currentUser} 
                  />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/resolver/issues/:id" 
              element={
                <DashboardLayout role="resolver">
                  <ResolverIssueDetails 
                    issues={issues} 
                    onUpdateStatus={handleUpdateStatus} 
                  />
                </DashboardLayout>
              } 
            />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute currentUser={currentUser} allowedRoles={['admin']} />}>
            <Route 
              path="/admin/dashboard" 
              element={
                <DashboardLayout role="admin">
                  <AdminDashboard 
                    issues={issues} 
                    resolvers={resolvers} 
                    users={users} 
                    departments={departments} 
                  />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/admin/issues" 
              element={
                <DashboardLayout role="admin">
                  <ManageIssues 
                    issues={issues} 
                    resolvers={resolvers} 
                    onAssignResolver={handleAssignResolver} 
                    onUpdateStatus={handleUpdateStatus} 
                  />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <DashboardLayout role="admin">
                  <ManageUsers users={users} />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/admin/resolvers" 
              element={
                <DashboardLayout role="admin">
                  <ManageResolvers 
                    resolvers={resolvers} 
                    departments={departments} 
                    onAddResolver={handleAddResolver} 
                  />
                </DashboardLayout>
              } 
            />
            <Route 
              path="/admin/departments" 
              element={
                <DashboardLayout role="admin">
                  <ManageDepartments 
                    departments={departments} 
                    resolvers={resolvers} 
                    onAddDepartment={handleAddDepartment}
                  />
                </DashboardLayout>
              } 
            />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
