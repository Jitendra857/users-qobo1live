import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortalLayout } from './components/PortalLayout';
import { LoginPage } from './pages/LoginPage';
import { PublicHiringPage } from './pages/PublicHiringPage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveStreamsPage } from './pages/LiveStreamsPage';
import { AllLiveDataPage } from './pages/AllLiveDataPage';
import { LiveRewardsPage } from './pages/LiveRewardsPage';
import { BroadcastManagementPage } from './pages/BroadcastManagementPage';
import { AgenciesPage } from './pages/AgenciesPage';
import { MembersPage } from './pages/MembersPage';
import { AnchorTagsPage } from './pages/AnchorTagsPage';
import { MonthlyReportsPage } from './pages/MonthlyReportsPage';
import { FreeEntryFramePage } from './pages/FreeEntryFramePage';
import { HiringManagementPage } from './pages/HiringManagementPage';
import { UsersMonitorPage } from './pages/UsersMonitorPage';
import { SupportDeskPage } from './pages/SupportDeskPage';
import { WithdrawalsPage } from './pages/WithdrawalsPage';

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
          <Route path="/hiring" element={<PublicHiringPage />} />

          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/live/video" element={<ProtectedRoute><LiveStreamsPage type="video" status="live" title="Live Video" /></ProtectedRoute>} />
          <Route path="/live/voice-room" element={<ProtectedRoute><LiveStreamsPage type="audio" status="live" title="Voice Room (Seat Lock)" /></ProtectedRoute>} />
          <Route path="/live/end-video" element={<ProtectedRoute><LiveStreamsPage type="video" status="ended" title="Live End Video" /></ProtectedRoute>} />
          <Route path="/live/end-audio" element={<ProtectedRoute><LiveStreamsPage type="audio" status="ended" title="Live End Audio" /></ProtectedRoute>} />
          <Route path="/live/all-data" element={<ProtectedRoute><AllLiveDataPage dataType="all" title="All Live Data" /></ProtectedRoute>} />
          <Route path="/live/video-data" element={<ProtectedRoute><AllLiveDataPage dataType="video" title="Video Live Data" /></ProtectedRoute>} />
          <Route path="/live/audio-data" element={<ProtectedRoute><AllLiveDataPage dataType="audio" title="Audio Live Data" /></ProtectedRoute>} />
          <Route path="/live/rewards" element={<ProtectedRoute><LiveRewardsPage /></ProtectedRoute>} />

          <Route path="/broadcasts" element={<ProtectedRoute><BroadcastManagementPage /></ProtectedRoute>} />
          <Route path="/agencies/add" element={<ProtectedRoute><AgenciesPage mode="add" /></ProtectedRoute>} />
          <Route path="/agencies/view" element={<ProtectedRoute><AgenciesPage mode="view" /></ProtectedRoute>} />

          <Route path="/bd/add" element={<ProtectedRoute><MembersPage roleFilter="bd" mode="add" title="Add Business Development" /></ProtectedRoute>} />
          <Route path="/bd/view" element={<ProtectedRoute><MembersPage roleFilter="bd" mode="view" title="View Business Development" /></ProtectedRoute>} />
          <Route path="/country-managers" element={<ProtectedRoute><MembersPage roleFilter="country_manager" mode="both" title="Country Managers (BDM)" /></ProtectedRoute>} />
          <Route path="/staff-roles" element={<ProtectedRoute><MembersPage roleFilter="staff" mode="both" title="CS & Users Monitor Staff" /></ProtectedRoute>} />

          <Route path="/anchor-tags" element={<ProtectedRoute><AnchorTagsPage /></ProtectedRoute>} />
          <Route path="/monthly-reports" element={<ProtectedRoute><MonthlyReportsPage /></ProtectedRoute>} />

          <Route path="/free-entry-frame" element={<ProtectedRoute><FreeEntryFramePage /></ProtectedRoute>} />
          <Route path="/hiring-requests" element={<ProtectedRoute><HiringManagementPage /></ProtectedRoute>} />
          <Route path="/users-monitor" element={<ProtectedRoute><UsersMonitorPage /></ProtectedRoute>} />
          <Route path="/support-desk" element={<ProtectedRoute><SupportDeskPage /></ProtectedRoute>} />
          <Route path="/withdrawals" element={<ProtectedRoute><WithdrawalsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
