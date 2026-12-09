import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortalLayout } from './components/PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { PublicBadyApplyPage } from './pages/PublicBadyApplyPage';
import { DashboardPage } from './pages/DashboardPage';
import { BadyPage } from './pages/BadyPage';
import { AgenciesPage } from './pages/AgenciesPage';
import { HostsPage } from './pages/HostsPage';
import { LiveNowPage } from './pages/LiveNowPage';
import { AllLiveDataPage } from './pages/AllLiveDataPage';
import { MonthlyReportsPage } from './pages/MonthlyReportsPage';
import { SuperAdminsPage } from './pages/SuperAdminsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 600 }}>
        Loading Qobo1live Portal...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <PortalLayout>{children}</PortalLayout>;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/bady-apply" element={<PublicBadyApplyPage />} />

          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          <Route path="/bady/add" element={<ProtectedRoute><BadyPage mode="add" /></ProtectedRoute>} />
          <Route path="/bady/view" element={<ProtectedRoute><BadyPage mode="view" /></ProtectedRoute>} />

          <Route path="/agencies/add" element={<ProtectedRoute><AgenciesPage mode="add" /></ProtectedRoute>} />
          <Route path="/agencies/view" element={<ProtectedRoute><AgenciesPage mode="view" /></ProtectedRoute>} />

          <Route path="/hosts/add" element={<ProtectedRoute><HostsPage mode="add" /></ProtectedRoute>} />
          <Route path="/hosts/view" element={<ProtectedRoute><HostsPage mode="view" /></ProtectedRoute>} />

          <Route path="/live/now" element={<ProtectedRoute><LiveNowPage /></ProtectedRoute>} />
          <Route path="/live/data" element={<ProtectedRoute><AllLiveDataPage dataType="all" title="Live Data & Beans" /></ProtectedRoute>} />
          <Route path="/reports/monthly" element={<ProtectedRoute><MonthlyReportsPage /></ProtectedRoute>} />

          <Route path="/super-admins" element={<ProtectedRoute><SuperAdminsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
