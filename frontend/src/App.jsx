import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/citizen/Dashboard';
import ReportComplaint from './pages/citizen/ReportComplaint';
import AdminDashboard from './pages/admin/Dashboard';
import WorkerDashboard from './pages/worker/Dashboard';
import ComplaintDetails from './pages/ComplaintDetails';
import Sidebar from './components/Sidebar';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : null;
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roles = (user.roles || []).map(role => 
    typeof role === 'string' ? role : (role.name || role.authority || '')
  );
  
  const hasRole = roles.some(role => allowedRoles.includes(role));
  
  if (!hasRole) {
    if (roles.includes('ROLE_ADMIN')) {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (roles.includes('ROLE_WORKER')) {
      return <Navigate to="/worker/dashboard" replace />;
    } else {
      return <Navigate to="/citizen/dashboard" replace />;
    }
  }
  
  return (
    <div className="flex min-h-screen bg-[#0a0b10]">
      <Sidebar user={user} />
      <div className="flex-1 ml-64 p-8 min-h-screen">
        {children}
      </div>
    </div>
  );
};

const RootRedirect = () => {
  try {
    const userString = localStorage.getItem('user');
    if (!userString) return <Home />;

    const user = JSON.parse(userString);
    const roles = (user?.roles || []).map(role => 
      typeof role === 'string' ? role : (role.name || role.authority || '')
    );

    if (roles.includes('ROLE_ADMIN')) {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (roles.includes('ROLE_WORKER')) {
      return <Navigate to="/worker/dashboard" replace />;
    } else {
      return <Navigate to="/citizen/dashboard" replace />;
    }
  } catch (e) {
    console.error("ROOT_REDIRECT_ERROR", e);
    localStorage.clear();
    return <Home />;
  }
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Citizen Routes */}
      <Route path="/citizen/dashboard" element={
        <ProtectedRoute allowedRoles={['ROLE_CITIZEN']}>
          <CitizenDashboard />
        </ProtectedRoute>
      } />
      <Route path="/citizen/report" element={
        <ProtectedRoute allowedRoles={['ROLE_CITIZEN']}>
          <ReportComplaint />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Worker Routes */}
      <Route path="/worker/dashboard" element={
        <ProtectedRoute allowedRoles={['ROLE_WORKER']}>
          <WorkerDashboard />
        </ProtectedRoute>
      } />

      <Route path="/complaint/:id" element={
        <ProtectedRoute allowedRoles={['ROLE_CITIZEN', 'ROLE_ADMIN', 'ROLE_WORKER']}>
          <ComplaintDetails />
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute allowedRoles={['ROLE_CITIZEN', 'ROLE_ADMIN', 'ROLE_WORKER']}>
          <Profile />
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
