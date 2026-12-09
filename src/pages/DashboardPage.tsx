import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Building2,
  Clock,
  Copy,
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

  const copyBadyLink = () => {
    const link = `${window.location.origin}/bady-apply?ref=${encodeURIComponent(user?.id || '')}`;
    navigator.clipboard.writeText(link);
    toast.success('Bady hiring share link copied!');
  };

  const teamCards = [
    ...(user?.role === 'admin' || user?.role === 'super_admin'
      ? [
          {
            label: 'Active Badys',
            value: stats?.activeBadys ?? 0,
            hint: 'Manage BD team',
            tone: 'pastel-lavender',
            icon: <Briefcase size={21} />,
            to: '/bady/view',
          },
          {
            label: 'Pending Bady Requests',
            value: stats?.pendingBadys ?? 0,
            hint: 'Review share-link apps',
            tone: 'pastel-amber',
            icon: <Clock size={21} />,
            to: '/bady/view',
          },
        ]
      : []),
    ...(user?.role !== 'agency'
      ? [
          {
            label: user?.role === 'admin' ? 'Total Agencies' : 'My Agencies',
            value: stats?.totalAgencies ?? 0,
            hint: 'View agency roster',
            tone: 'pastel-mint',
            icon: <Building2 size={21} />,
            to: '/agencies/view',
          },
        ]
      : []),
    {
      label: 'Total Hosts',
      value: stats?.totalHosts ?? 0,
      hint: 'All agency hosts',
      tone: 'pastel-sky',
      icon: <Users size={21} />,
      to: '/hosts/view',
    },
    {
      label: 'Pending Hosts',
      value: stats?.pendingHosts ?? 0,
      hint: 'Awaiting approval',
      tone: 'pastel-peach',
      icon: <Clock size={21} />,
      to: '/hosts/view',
    },
    {
      label: 'Approved Hosts',
      value: stats?.approvedHosts ?? 0,
      hint: 'Verified live talent',
      tone: 'pastel-mint',
      icon: <UserCheck size={21} />,
      to: '/hosts/view',
    },
    ...(user?.role === 'admin'
      ? [
          {
            label: 'Super Admins',
            value: stats?.totalSuperAdmins ?? 0,
            hint: 'Manage accounts',
            tone: 'pastel-amber',
            icon: <Shield size={21} />,
            to: '/super-admins',
          },
        ]
      : []),
  ];

  const liveCards = [
    {
      label: 'Live Now',
      value: stats?.activeLiveNow ?? 0,
      hint: 'Active video & voice rooms',
      tone: 'pastel-rose',
      icon: <Radio size={21} />,
      to: '/live/now',
    },
    {
      label: 'Video Live Hours',
      value: `${stats?.videoLiveHours ?? 0} hrs`,
      hint: 'View live data & beans',
      tone: 'pastel-sky',
      icon: <Video size={21} />,
      to: '/live/data',
    },
    {
      label: 'Audio Live Hours',
      value: `${stats?.audioLiveHours ?? 0} hrs`,
      hint: 'View voice room report',
      tone: 'pastel-lavender',
      icon: <Mic size={21} />,
      to: '/live/data',
    },
  ];

  const workflowSteps =
    user?.role === 'admin' || user?.role === 'super_admin'
      ? [
          { num: 1, title: 'Hire Bady (BD)', desc: 'Add manually or share invite link', to: '/bady/view' },
          { num: 2, title: 'Onboard Agencies', desc: 'Badys link agencies under your team', to: '/agencies/view' },
          { num: 3, title: 'Track Agency Hosts', desc: 'Approve hosts & monitor live hours', to: '/hosts/view' },
        ]
      : user?.role === 'bd'
      ? [
          { num: 1, title: 'Add Agencies', desc: 'Create & link agencies under you', to: '/agencies/add' },
          { num: 2, title: 'Add Hosts', desc: 'Assign hosts into your agencies', to: '/hosts/add' },
          { num: 3, title: 'Monitor Live Data', desc: 'Track host beans & duration', to: '/live/data' },
        ]
      : [
          { num: 1, title: 'Add Hosts', desc: `Search & add to ${user?.agencyCode || 'agency'}`, to: '/hosts/add' },
          { num: 2, title: 'Live Rooms', desc: 'Monitor live video & seat locks', to: '/live/now' },
          { num: 3, title: 'Monthly Reports', desc: 'Download talent & duration CSV', to: '/reports/monthly' },
        ];

  return (
    <div>
      <div className="hero-banner">
        <div style={{ zIndex: 1 }}>
          <div className="hero-pill">
            <Sparkles size={13} /> Qobo1live Partner Portal
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.025em' }}>
            Welcome, {user?.fullName || 'Partner'}
          </h1>
          <p style={{ fontSize: 13.5, opacity: 0.92, marginTop: 4, maxWidth: 600 }}>
            {user?.role === 'agency'
              ? `Manage your Agency (${user.agencyCode || '-'}) hosts and track real-time live performance.`
              : user?.role === 'bd'
              ? 'Add Agencies under your Bady account, onboard hosts, and monitor performance.'
              : 'Hire Badys manually or via share link, track linked Agencies, and monitor Hosts in real time.'}
          </p>
        </div>

        <div className="hero-actions">
          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <>
              <button className="btn btn-glass btn-sm" onClick={() => navigate('/bady/add')}>
                <UserPlus size={14} /> Add Bady
              </button>
              <button className="btn btn-glass btn-sm" onClick={copyBadyLink}>
                <Copy size={14} /> Share Bady Link
              </button>
            </>
          )}
          {user?.role !== 'agency' && (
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

      {/* Role Workflow Strip */}
      <div className="flow-strip">
        {workflowSteps.map((step) => (
          <div key={step.num} className="flow-step-card" onClick={() => navigate(step.to)}>
            <div className="flow-step-num">{step.num}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13.8 }}>{step.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{step.desc}</div>
            </div>
            <ArrowUpRight size={16} color="var(--text-secondary)" />
          </div>
        ))}
      </div>

      <div className="section-subhead">Team &amp; Onboarding</div>
      <div className="stat-grid" style={{ marginBottom: 22 }}>
        {teamCards.map((c) => (
          <div key={c.label} className={`pastel-card ${c.tone}`} onClick={() => navigate(c.to)}>
            <div>
              <div className="pastel-label">{c.label}</div>
              <div className="pastel-value">{loading ? '...' : c.value}</div>
              <div className="pastel-hint">{c.hint} →</div>
            </div>
            <div className="pastel-icon-pill">{c.icon}</div>
          </div>
        ))}
      </div>

      <div className="section-subhead">Live &amp; Streaming Activity</div>
      <div className="stat-grid">
        {liveCards.map((c) => (
          <div key={c.label} className={`pastel-card ${c.tone}`} onClick={() => navigate(c.to)}>
            <div>
              <div className="pastel-label">{c.label}</div>
              <div className="pastel-value">{loading ? '...' : c.value}</div>
              <div className="pastel-hint">{c.hint} →</div>
            </div>
            <div className="pastel-icon-pill">{c.icon}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
