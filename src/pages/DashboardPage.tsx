import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  CalendarDays,
  Clock,
  Globe2,
  Landmark,
  Mic,
  RefreshCw,
  Sparkles,
  UserPlus,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard');
      setStats(res.data.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const cards = [
    {
      label: 'Pending Broadcaster',
      value: stats?.pendingBroadcasters ?? 0,
      tone: 'pastel-peach',
      icon: <Landmark size={21} />,
      to: '/broadcasts',
    },
    {
      label: 'Approved Broadcaster',
      value: stats?.approvedBroadcasters ?? 0,
      tone: 'pastel-mint',
      icon: <Clock size={21} />,
      to: '/broadcasts',
    },
    {
      label: 'Rejected Broadcaster',
      value: stats?.rejectedBroadcasters ?? 0,
      tone: 'pastel-rose',
      icon: <UserPlus size={21} />,
      to: '/broadcasts',
    },
    {
      label: 'Audio Live',
      value: `${stats?.audioLiveHours ?? 0} Hours`,
      tone: 'pastel-lavender',
      icon: <Mic size={21} />,
      to: '/live/audio-data',
    },
    {
      label: 'Video Live',
      value: `${stats?.videoLiveHours ?? 0} Hours`,
      tone: 'pastel-sky',
      icon: <Video size={21} />,
      to: '/live/video-data',
    },
    {
      label: 'Total Business Development',
      value: stats?.totalBusinessDevelopment ?? 0,
      tone: 'pastel-amber',
      icon: <Users size={21} />,
      to: user?.role === 'super_admin' || user?.role === 'country_manager' ? '/bd/view' : '/dashboard',
    },
    {
      label: 'Total Agencies',
      value: stats?.totalAgencies ?? 0,
      tone: 'pastel-mint',
      icon: <Building2 size={21} />,
      to: user?.role === 'agency' ? '/dashboard' : '/agencies/view',
    },
    ...(user?.role === 'super_admin'
      ? [
          {
            label: 'Country Managers (BDM)',
            value: stats?.totalCountryManagers ?? 0,
            tone: 'pastel-sky',
            icon: <Globe2 size={21} />,
            to: '/country-managers',
          },
        ]
      : []),
    {
      label: 'Team Pending Withdrawals',
      value: stats?.pendingWithdrawals ?? 0,
      tone: 'pastel-rose',
      icon: <Wallet size={21} />,
      to: '/withdrawals',
    },
  ];

  return (
    <div>
      <div className="hero-banner">
        <div style={{ zIndex: 1 }}>
          <div className="hero-pill">
            <Sparkles size={13} /> Qobo1live Partner Portal
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.fullName || 'Partner'}
          </h1>
          <p style={{ fontSize: 13.5, opacity: 0.9, marginTop: 4 }}>
            Track your broadcasters, live hours, agency performance &amp; team withdrawals in real time.
          </p>
        </div>

        <div className="hero-actions">
          <button className="btn btn-glass btn-sm" onClick={() => navigate('/live/all-data')}>
            <Activity size={14} /> All Live Data
          </button>
          <button className="btn btn-glass btn-sm" onClick={() => navigate('/monthly-reports')}>
            <CalendarDays size={14} /> Monthly Reports
          </button>
          <button className="btn btn-glass btn-sm" onClick={loadStats} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map((c) => (
          <div key={c.label} className={`pastel-card ${c.tone}`} onClick={() => navigate(c.to)}>
            <div>
              <div className="pastel-label">{c.label}</div>
              <div className="pastel-value">{loading ? '...' : c.value}</div>
            </div>
            <div className="pastel-icon-pill">{c.icon}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
