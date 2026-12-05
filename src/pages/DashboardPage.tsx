import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Clock,
  Globe2,
  Landmark,
  Mic,
  RefreshCw,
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
      icon: <Landmark size={20} />,
      to: '/broadcasts',
    },
    {
      label: 'Approved Broadcaster',
      value: stats?.approvedBroadcasters ?? 0,
      tone: 'pastel-mint',
      icon: <Clock size={20} />,
      to: '/broadcasts',
    },
    {
      label: 'Rejected Broadcaster',
      value: stats?.rejectedBroadcasters ?? 0,
      tone: 'pastel-rose',
      icon: <UserPlus size={20} />,
      to: '/broadcasts',
    },
    {
      label: 'Audio Live',
      value: `${stats?.audioLiveHours ?? 0} Hours`,
      tone: 'pastel-lavender',
      icon: <Mic size={20} />,
      to: '/live/audio-data',
    },
    {
      label: 'Video Live',
      value: `${stats?.videoLiveHours ?? 0} Hours`,
      tone: 'pastel-sky',
      icon: <Video size={20} />,
      to: '/live/video-data',
    },
    {
      label: 'Total Business Development',
      value: stats?.totalBusinessDevelopment ?? 0,
      tone: 'pastel-amber',
      icon: <Users size={20} />,
      to: user?.role === 'super_admin' || user?.role === 'country_manager' ? '/bd/view' : '/dashboard',
    },
    {
      label: 'Total Agencies',
      value: stats?.totalAgencies ?? 0,
      tone: 'pastel-mint',
      icon: <Building2 size={20} />,
      to: user?.role === 'agency' ? '/dashboard' : '/agencies/view',
    },
    ...(user?.role === 'super_admin'
      ? [
          {
            label: 'Country Managers (BDM)',
            value: stats?.totalCountryManagers ?? 0,
            tone: 'pastel-sky',
            icon: <Globe2 size={20} />,
            to: '/country-managers',
          },
        ]
      : []),
    {
      label: 'Team Pending Withdrawals',
      value: stats?.pendingWithdrawals ?? 0,
      tone: 'pastel-rose',
      icon: <Wallet size={20} />,
      to: '/withdrawals',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of broadcasters, live hours, hierarchy &amp; withdrawals</p>
        </div>
        <button className="btn btn-outline" onClick={loadStats} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="stat-grid">
        {cards.map((c) => (
          <div key={c.label} className={`pastel-card ${c.tone}`} onClick={() => navigate(c.to)}>
            <div>
              <div className="pastel-label">{c.label}</div>
              <div className="pastel-value">{loading ? '...' : c.value}</div>
            </div>
            <div>{c.icon}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
