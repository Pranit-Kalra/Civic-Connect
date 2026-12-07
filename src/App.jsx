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
import api from './services/api';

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
      <div className="dashboard-body dashboard-outlined">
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
    if (
      parsed &&
      typeof parsed === 'object' &&
      VALID_ROLES.includes(parsed.role) &&
      parsed.email !== 'amit.kumar@example.com' &&
      parsed.email !== 'neha.gupta@example.com'
    ) {
      return parsed;
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const getStoredUsers = () => {
  const saved = localStorage.getItem('civic_users');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (u) => u.email !== 'amit.kumar@example.com' && u.email !== 'neha.gupta@example.com'
        );
      }
    } catch (e) {
      console.error('Error reading civic_users', e);
    }
  }
  return initialUsers;
};

const getStoredIssues = () => {
  const saved = localStorage.getItem('civic_issues');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.error('Error reading civic_issues', e);
    }
  }
  return initialIssues;
};

const getStoredResolvers = () => {
  const saved = localStorage.getItem('civic_resolvers');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.error('Error reading civic_resolvers', e);
    }
  }
  return initialResolvers;
};

function App() {
  // 1. Central React State (Simulating Database in memory + localStorage)
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [issues, setIssues] = useState(getStoredIssues);
  const [resolvers, setResolvers] = useState(getStoredResolvers);
  const [users, setUsers] = useState(getStoredUsers);
  const [departments, setDepartments] = useState(initialDepartments);
  const [isLoadingApi, setIsLoadingApi] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  // Fetch initial data from REST API endpoints on component mount
  useEffect(() => {
    const fetchPlatformData = async () => {
      try {
        setIsLoadingApi(true);
        const [fetchedIssues, fetchedResolvers, fetchedDepartments, fetchedUsers] = await Promise.all([
          api.getIssues(),
          api.getResolvers(),
          api.getDepartments(),
          api.getUsers()
        ]);

        if (fetchedIssues && fetchedIssues.length > 0) setIssues(fetchedIssues);
        if (fetchedResolvers && fetchedResolvers.length > 0) setResolvers(fetchedResolvers);
        if (fetchedDepartments && fetchedDepartments.length > 0) setDepartments(fetchedDepartments);
        if (fetchedUsers) setUsers(fetchedUsers);
        setApiConnected(true);
      } catch (err) {
        console.error('[App] Failed to load data from API:', err);
      } finally {
        setIsLoadingApi(false);
      }
    };

    fetchPlatformData();
  }, []);

  // Persist platform data to localStorage
  useEffect(() => {
    localStorage.setItem('civic_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('civic_resolvers', JSON.stringify(resolvers));
  }, [resolvers]);

  useEffect(() => {
    localStorage.setItem('civic_issues', JSON.stringify(issues));
  }, [issues]);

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
  const handleAddIssue = async (newIssue) => {
    setIssues((prevIssues) => [newIssue, ...prevIssues]);
    await api.createIssue(newIssue);
  };

  // Update status & resolution details (used by Resolver & Admin)
  const handleUpdateStatus = async (issueId, newStatus, resolutionNote = '') => {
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
    await api.updateIssueStatus(issueId, newStatus, resolutionNote);
  };

  // Assign issue to a resolver (used by Admin)
  const handleAssignResolver = async (issueId, resolverName, resolverId) => {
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
    await api.assignResolver(issueId, resolverName, resolverId);
  };

  // Add new user (Citizen registration)
  const handleAddUser = async (newUser) => {
    setUsers((prevUsers) => [...prevUsers, newUser]);
    await api.registerUser(newUser);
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
      <Navbar currentUser={currentUser} onLogout={handleLogout} apiConnected={apiConnected} />

      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home currentUser={currentUser} />} />
          <Route 
            path="/login" 
            element={<Login onLogin={handleLogin} initialUsers={users} resolvers={resolvers} />} 
          />
          <Route 
            path="/register" 
            element={<Register onLogin={handleLogin} onAddUser={handleAddUser} users={users} resolvers={resolvers} />} 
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