import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  Clock,
  Mic,
  Radio,
  RefreshCw,
  Shield,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  Video,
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
    ...(user?.role !== 'agency'
      ? [
          {
            label: user?.role === 'super_admin' ? 'My Agencies' : 'Total Agencies',
            value: stats?.totalAgencies ?? 0,
            tone: 'pastel-mint',
            icon: <Building2 size={21} />,
            to: '/agencies/view',
          },
        ]
      : []),
    {
      label: 'Total Hosts',
      value: stats?.totalHosts ?? 0,
      tone: 'pastel-sky',
      icon: <Users size={21} />,
      to: '/hosts/view',
    },
    {
      label: 'Pending Hosts',
      value: stats?.pendingHosts ?? 0,
      tone: 'pastel-peach',
      icon: <Clock size={21} />,
      to: '/hosts/view',
    },
    {
      label: 'Approved Hosts',
      value: stats?.approvedHosts ?? 0,
      tone: 'pastel-mint',
      icon: <UserCheck size={21} />,
      to: '/hosts/view',
    },
    {
      label: 'Live Now',
      value: stats?.activeLiveNow ?? 0,
      tone: 'pastel-rose',
      icon: <Radio size={21} />,
      to: '/live/now',
    },
    {
      label: 'Video Live Hours',
      value: `${stats?.videoLiveHours ?? 0} hrs`,
      tone: 'pastel-sky',
      icon: <Video size={21} />,
      to: '/live/data',
    },
    {
      label: 'Audio Live Hours',
      value: `${stats?.audioLiveHours ?? 0} hrs`,
      tone: 'pastel-lavender',
      icon: <Mic size={21} />,
      to: '/live/data',
    },
    ...(user?.role === 'admin'
      ? [
          {
            label: 'Super Admins',
            value: stats?.totalSuperAdmins ?? 0,
            tone: 'pastel-amber',
            icon: <Shield size={21} />,
            to: '/super-admins',
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="hero-banner">
        <div style={{ zIndex: 1 }}>
          <div className="hero-pill">
            <Sparkles size={13} /> Qobo1live Partner Portal
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Welcome, {user?.fullName || 'Partner'}
          </h1>
          <p style={{ fontSize: 13.5, opacity: 0.9, marginTop: 4 }}>
            {user?.role === 'agency'
              ? `Manage your Agency (${user.agencyCode || '-'}) hosts and track live performance.`
              : 'Manage your agencies, onboard hosts, and track live streaming performance.'}
          </p>
        </div>

        <div className="hero-actions">
          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <button className="btn btn-glass btn-sm" onClick={() => navigate('/agencies/add')}>
              <UserPlus size={14} /> Add Agency
            </button>
          )}
          <button className="btn btn-glass btn-sm" onClick={() => navigate('/hosts/add')}>
            <UserPlus size={14} /> Add Host
          </button>
          <button className="btn btn-glass btn-sm" onClick={() => navigate('/live/data')}>
            <Activity size={14} /> Live Data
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
