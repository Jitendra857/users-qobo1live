import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, PortalRole, useAuth } from './context/AuthContext';
import { PortalLayout } from './components/PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { PublicBadyApplyPage } from './pages/PublicBadyApplyPage';
import { PublicSuperAdminApplyPage } from './pages/PublicSuperAdminApplyPage';
import { DashboardPage } from './pages/DashboardPage';
import { BadyPage } from './pages/BadyPage';
import { AgenciesPage } from './pages/AgenciesPage';
import { HostsPage } from './pages/HostsPage';
import { LiveNowPage } from './pages/LiveNowPage';
import { AllLiveDataPage } from './pages/AllLiveDataPage';
import { MonthlyReportsPage } from './pages/MonthlyReportsPage';
import { SuperAdminsPage } from './pages/SuperAdminsPage';
import { StaffPage } from './pages/StaffPage';
import { MonitorPage } from './pages/MonitorPage';
import { CsSupportPage } from './pages/CsSupportPage';
import { WithdrawalsPage } from './pages/WithdrawalsPage';
import { TransactionsPage } from './pages/TransactionsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: PortalRole[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 600 }}>
        Loading Qobo1live Portal...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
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
          <Route path="/apply-super-admin" element={<PublicSuperAdminApplyPage />} />
          <Route path="/super-admin-apply" element={<PublicSuperAdminApplyPage />} />

          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          <Route path="/bady/add" element={<ProtectedRoute roles={['admin', 'official', 'super_admin']}><BadyPage mode="add" /></ProtectedRoute>} />
          <Route path="/bady/view" element={<ProtectedRoute roles={['admin', 'official', 'super_admin']}><BadyPage mode="view" /></ProtectedRoute>} />

          <Route path="/agencies/add" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd']}><AgenciesPage mode="add" /></ProtectedRoute>} />
          <Route path="/agencies/view" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd']}><AgenciesPage mode="view" /></ProtectedRoute>} />

          <Route path="/hosts/add" element={<ProtectedRoute roles={['admin', 'official', 'bd', 'agency']}><HostsPage mode="add" /></ProtectedRoute>} />
          <Route path="/hosts/view" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd', 'agency']}><HostsPage mode="view" /></ProtectedRoute>} />

          <Route path="/live/now" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd', 'agency']}><LiveNowPage /></ProtectedRoute>} />
          <Route path="/live/data" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd', 'agency']}><AllLiveDataPage dataType="all" title="Live Data & Beans" /></ProtectedRoute>} />
          <Route path="/reports/monthly" element={<ProtectedRoute roles={['admin', 'official', 'super_admin', 'bd', 'agency']}><MonthlyReportsPage /></ProtectedRoute>} />

          <Route path="/withdrawals" element={<ProtectedRoute roles={['admin', 'official', 'bd', 'agency', 'cs']}><WithdrawalsPage /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute roles={['admin', 'official', 'agency']}><TransactionsPage /></ProtectedRoute>} />

          <Route path="/monitor" element={<ProtectedRoute roles={['admin', 'official', 'monitor']}><MonitorPage /></ProtectedRoute>} />
          <Route path="/cs-support" element={<ProtectedRoute roles={['admin', 'official', 'cs']}><CsSupportPage /></ProtectedRoute>} />
          <Route path="/staff/monitor-cs" element={<ProtectedRoute roles={['admin', 'official']}><StaffPage /></ProtectedRoute>} />

          <Route path="/super-admins" element={<ProtectedRoute roles={['admin', 'official']}><SuperAdminsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
