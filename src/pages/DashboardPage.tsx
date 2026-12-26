import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Coins,
  Copy,
  Eye,
  Headphones,
  HelpCircle,
  Mic,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  Video,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any>(null);
  const [monthly, setMonthly] = useState<any[]>([]);
  const [hosts, setHosts] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [chartMetric, setChartMetric] = useState<'hours' | 'active' | 'talent'>('hours');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedSa, setCopiedSa] = useState(false);

  const isOpsRole = user?.role === 'monitor' || user?.role === 'cs';

  const loadAll = async () => {
    setLoading(true);
    try {
      const year = new Date().getFullYear();
      if (isOpsRole) {
        const dashRes = await api.get('/dashboard');
        setStats(dashRes.data.data || {});
        setMonthly([]);
        setHosts([]);
        setAgencies([]);
      } else {
        const [dashRes, monthRes, hostRes, agencyRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/reports/monthly', { params: { year } }).catch(() => ({ data: { data: [] } })),
          api.get('/hosts', { params: { status: 'all' } }).catch(() => ({ data: { data: [] } })),
          user?.role !== 'agency'
            ? api.get('/agencies').catch(() => ({ data: { data: [] } }))
            : Promise.resolve({ data: { data: [] } }),
        ]);
        setStats(dashRes.data.data || {});
        setMonthly(monthRes.data.data || []);
        setHosts(hostRes.data.data || []);
        setAgencies(agencyRes.data.data || []);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const copyBadyLink = () => {
    const link = `${window.location.origin}/bady-apply?ref=${encodeURIComponent(user?.id || '')}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success('Bady hiring share link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const copySuperAdminLink = () => {
    const link = `${window.location.origin}/super-admin-apply?ref=${encodeURIComponent(user?.id || '')}`;
    navigator.clipboard.writeText(link);
    setCopiedSa(true);
    toast.success('Super Admin hiring share link copied!');
    setTimeout(() => setCopiedSa(false), 2000);
  };

  // Compute Revenue & Analytics metrics from real scoped records
  const totalBeans = hosts.reduce((sum, h) => sum + (Number(h.beans) || 0), 0);
  const estAgencyShare = Math.round(totalBeans * 0.1);
  const videoHrs = Number(stats?.videoLiveHours || 0);
  const audioHrs = Number(stats?.audioLiveHours || 0);
  const totalLiveHrs = Math.round((videoHrs + audioHrs) * 10) / 10;

  // Group beans + host count by Agency for Revenue Breakdown chart
  const agencyMetricsMap = new Map<string, { name: string; code: string; beans: number; hosts: number }>();
  agencies.forEach((a) => {
    agencyMetricsMap.set(a.code, {
      name: a.name || a.code,
      code: a.code,
      beans: 0,
      hosts: Number(a.hostCount) || 0,
    });
  });
  hosts.forEach((h) => {
    const code = h.agencyCode || 'UNASSIGNED';
    const curr = agencyMetricsMap.get(code) || {
      name: h.agencyName || code,
      code,
      beans: 0,
      hosts: 0,
    };
    curr.beans += Number(h.beans) || 0;
    if (!agencies.some((a) => a.code === code)) {
      curr.hosts += 1;
    }
    agencyMetricsMap.set(code, curr);
  });

  const agencyBreakdown = Array.from(agencyMetricsMap.values())
    .sort((a, b) => b.beans - a.beans || b.hosts - a.hosts)
    .slice(0, 5);
  const maxAgencyBeans = Math.max(1, ...agencyBreakdown.map((a) => a.beans));
  const maxAgencyHosts = Math.max(1, ...agencyBreakdown.map((a) => a.hosts));

  // Monthly chart values
  const monthPoints = SHORT_MONTHS.map((shortLabel, idx) => {
    const row = monthly[idx];
    const hrs = row ? Math.round(((Number(row.durationSeconds) || 0) / 3600) * 10) / 10 : 0;
    const active = row ? Number(row.activeTalent) || 0 : 0;
    const talent = row ? Number(row.totalTalent) || 0 : 0;
    const val = chartMetric === 'hours' ? hrs : chartMetric === 'active' ? active : talent;
    return { shortLabel, fullMonth: row?.month || shortLabel, hrs, active, talent, val };
  });
  const maxMonthVal = Math.max(1, ...monthPoints.map((m) => m.val));
  const totalYearHrs = Math.round(monthPoints.reduce((s, m) => s + m.hrs, 0) * 10) / 10;

  // Video vs Audio SVG donut math
  const splitSum = videoHrs + audioHrs;
  const videoPct = splitSum > 0 ? Math.round((videoHrs / splitSum) * 100) : 50;
  const donutRadius = 36;
  const donutCirc = 2 * Math.PI * donutRadius;
  const videoStroke = splitSum > 0 ? (videoPct / 100) * donutCirc : donutCirc * 0.5;

  // Top 5 hosts by beans
  const topHosts = [...hosts]
    .sort((a, b) => (Number(b.beans) || 0) - (Number(a.beans) || 0))
    .slice(0, 5);

  const isHierarchyLeader =
    user?.role === 'admin' || user?.role === 'official' || user?.role === 'super_admin';

  const pipelineItems = isHierarchyLeader
    ? [
        {
          step: '1',
          title: 'Hire Bady (BD)',
          sub: `${stats?.activeBadys ?? 0} Active · ${stats?.pendingBadys ?? 0} Pending approval`,
          actionLabel: 'Manage',
          to: '/bady/view',
        },
        {
          step: '2',
          title: 'Linked Agencies',
          sub: `${stats?.totalAgencies ?? 0} Agencies under you & your Badys`,
          actionLabel: 'View',
          to: '/agencies/view',
        },
        {
          step: '3',
          title: 'Agency Hosts',
          sub: `${stats?.approvedHosts ?? 0} Approved · ${stats?.pendingHosts ?? 0} Pending`,
          actionLabel: 'Track',
          to: '/hosts/view',
        },
      ]
      : user?.role === 'bd'
      ? [
          {
            step: '1',
            title: 'My Agencies',
            sub: `${stats?.totalAgencies ?? 0} Agencies added by your Bady account`,
            actionLabel: 'Add / View',
            to: '/agencies/view',
          },
          {
            step: '2',
            title: 'My Hosts',
            sub: `${stats?.totalHosts ?? 0} Total hosts across your agencies`,
            actionLabel: 'Manage',
            to: '/hosts/view',
          },
          {
            step: '3',
            title: 'Live Tracking',
            sub: `${totalLiveHrs} hrs streamed across your team`,
            actionLabel: 'Reports',
            to: '/live/data',
          },
        ]
      : [
          {
            step: '1',
            title: `Agency ${user?.agencyCode || ''}`,
            sub: `${stats?.approvedHosts ?? 0} Approved · ${stats?.pendingHosts ?? 0} Pending`,
            actionLabel: 'Add Host',
            to: '/hosts/add',
          },
          {
            step: '2',
            title: 'Live Rooms',
            sub: `${stats?.activeLiveNow ?? 0} Live streams active right now`,
            actionLabel: 'Monitor',
            to: '/live/now',
          },
          {
            step: '3',
            title: 'Revenue & Beans',
            sub: `${totalBeans.toLocaleString()} Total host beans`,
            actionLabel: 'Details',
            to: '/live/data',
          },
        ];

  if (isOpsRole) {
    return (
      <div>
        <div className="dash-header-bar">
          <div style={{ zIndex: 1 }}>
            <div className="hero-pill">
              <Sparkles size={12} /> {user?.role === 'monitor' ? 'Monitor ID Operations' : 'CS Support Operations'}
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Welcome back, {user?.fullName || 'Staff'}
            </h1>
            <p style={{ fontSize: 13, opacity: 0.9, marginTop: 3 }}>
              {user?.role === 'monitor'
                ? 'Monitor live rooms, close rule-breaking streams, ban/unban users & resolve reports.'
                : 'Resolve user unban help tickets, handle reports & check withdrawal status.'}
            </p>
          </div>
          <div className="hero-actions">
            {user?.role === 'monitor' ? (
              <button className="btn btn-glass btn-sm" onClick={() => navigate('/monitor')}>
                <Eye size={14} /> Open Monitor Desk
              </button>
            ) : (
              <button className="btn btn-glass btn-sm" onClick={() => navigate('/cs-support')}>
                <Headphones size={14} /> Open CS Help Desk
              </button>
            )}
            <button className="btn btn-glass btn-sm" onClick={loadAll} disabled={loading}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        <div className="dash-kpi-grid">
          <div className="dash-kpi-card" onClick={() => navigate(user?.role === 'monitor' ? '/monitor' : '/cs-support')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Live Rooms Now</div>
                <div className="dash-kpi-num" style={{ color: '#16a34a' }}>{loading ? '...' : stats?.activeLiveNow ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
                <Radio size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Active video &amp; voice rooms</span>
              <ArrowUpRight size={14} />
            </div>
          </div>

          <div className="dash-kpi-card" onClick={() => navigate(user?.role === 'monitor' ? '/monitor' : '/cs-support')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Pending Room Reports</div>
                <div className="dash-kpi-num" style={{ color: '#d97706' }}>{loading ? '...' : stats?.openReportsCount ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
                <AlertTriangle size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Review &amp; resolve alerts</span>
              <ArrowUpRight size={14} />
            </div>
          </div>

          <div className="dash-kpi-card" onClick={() => navigate(user?.role === 'cs' ? '/cs-support' : '/monitor')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Open Help Tickets</div>
                <div className="dash-kpi-num" style={{ color: 'var(--accent)' }}>{loading ? '...' : stats?.openTicketsCount ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                <HelpCircle size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Account unban requests</span>
              <ArrowUpRight size={14} />
            </div>
          </div>

          <div className="dash-kpi-card" onClick={() => navigate(user?.role === 'monitor' ? '/monitor' : '/cs-support')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Scoped Agencies / Hosts</div>
                <div className="dash-kpi-num">{loading ? '...' : `${stats?.totalAgencies ?? 0} / ${stats?.totalHosts ?? 0}`}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                <ShieldCheck size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Strict team scope enforced</span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Compact Executive Header */}
      <div className="dash-header-bar">
        <div style={{ zIndex: 1 }}>
          <div className="hero-pill">
            <Sparkles size={12} /> Qobo1live Partner Overview
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Welcome back, {user?.fullName || 'Partner'}
          </h1>
          <p style={{ fontSize: 13, opacity: 0.9, marginTop: 3 }}>
            {user?.role === 'agency'
              ? `Real-time revenue, live hours, and host metrics for Agency ${user.agencyCode || ''}.`
              : user?.role === 'bd'
              ? 'Overview of your added Agencies, Hosts, Live Hours, and Beans revenue.'
              : 'Live summary of your Badys, Agencies, Hosts, and streaming revenue.'}
          </p>
        </div>

        <div className="hero-actions">
          {(user?.role === 'admin' || user?.role === 'official') && (
            <>
              <button className="btn btn-glass btn-sm" onClick={() => navigate('/super-admins')}>
                <ShieldCheck size={14} /> Add Super Admin
              </button>
              <button className="btn btn-glass btn-sm" onClick={copySuperAdminLink}>
                {copiedSa ? <Check size={14} /> : <Copy size={14} />}
                {copiedSa ? 'SA Link Copied' : 'Share Super Admin Link'}
              </button>
            </>
          )}
          {isHierarchyLeader && (
            <>
              <button className="btn btn-glass btn-sm" onClick={() => navigate('/bady/add')}>
                <UserPlus size={14} /> Hire Bady
              </button>
              <button className="btn btn-glass btn-sm" onClick={copyBadyLink}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Link Copied' : 'Share Bady Link'}
              </button>
            </>
          )}
          {user?.role === 'bd' && (
            <button className="btn btn-glass btn-sm" onClick={() => navigate('/agencies/add')}>
              <UserPlus size={14} /> Add Agency
            </button>
          )}
          {user?.role === 'agency' && (
            <button className="btn btn-glass btn-sm" onClick={() => navigate('/hosts/add')}>
              <UserPlus size={14} /> Add Host
            </button>
          )}
          <button className="btn btn-glass btn-sm" onClick={loadAll} disabled={loading}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* 4 Crisp Primary KPI Cards in 1 Balanced Row */}
      <div className="dash-kpi-grid">
        <div className="dash-kpi-card" onClick={() => navigate('/live/data')}>
          <div className="dash-kpi-top">
            <div>
              <div className="dash-kpi-title">Total Revenue (Beans)</div>
              <div className="dash-kpi-num" style={{ color: 'var(--accent)' }}>
                {loading ? '...' : totalBeans.toLocaleString()}
              </div>
            </div>
            <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <Coins size={20} />
            </div>
          </div>
          <div className="dash-kpi-footer">
            <span>Est. 10% Share: <strong>{estAgencyShare.toLocaleString()}</strong></span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        {isHierarchyLeader ? (
          <div className="dash-kpi-card" onClick={() => navigate('/bady/view')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Active Badys (BD)</div>
                <div className="dash-kpi-num">{loading ? '...' : stats?.activeBadys ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#ede9fe', color: '#5b21b6' }}>
                <Briefcase size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Pending Requests: <strong style={{ color: '#d97706' }}>{stats?.pendingBadys ?? 0}</strong></span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        ) : user?.role === 'bd' ? (
          <div className="dash-kpi-card" onClick={() => navigate('/agencies/view')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">My Agencies</div>
                <div className="dash-kpi-num">{loading ? '...' : stats?.totalAgencies ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
                <Building2 size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Active Agencies Linked</span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        ) : (
          <div className="dash-kpi-card" onClick={() => navigate('/hosts/view')}>
            <div className="dash-kpi-top">
              <div>
                <div className="dash-kpi-title">Approved Hosts</div>
                <div className="dash-kpi-num" style={{ color: '#16a34a' }}>{loading ? '...' : stats?.approvedHosts ?? 0}</div>
              </div>
              <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
                <Users size={20} />
              </div>
            </div>
            <div className="dash-kpi-footer">
              <span>Pending Approval: <strong>{stats?.pendingHosts ?? 0}</strong></span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        )}

        <div className="dash-kpi-card" onClick={() => navigate(user?.role !== 'agency' ? '/agencies/view' : '/live/now')}>
          <div className="dash-kpi-top">
            <div>
              <div className="dash-kpi-title">{user?.role !== 'agency' ? 'Total Agencies & Hosts' : 'Live Rooms Now'}</div>
              <div className="dash-kpi-num">
                {loading
                  ? '...'
                  : user?.role !== 'agency'
                  ? `${stats?.totalAgencies ?? 0} / ${stats?.totalHosts ?? 0}`
                  : stats?.activeLiveNow ?? 0}
              </div>
            </div>
            <div className="pastel-icon-pill" style={{ background: '#ffe4e6', color: '#be123c' }}>
              {user?.role !== 'agency' ? <Building2 size={20} /> : <Radio size={20} />}
            </div>
          </div>
          <div className="dash-kpi-footer">
            <span>
              Live Now: <strong style={{ color: '#16a34a' }}>{stats?.activeLiveNow ?? 0}</strong>
            </span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div className="dash-kpi-card" onClick={() => navigate('/reports/monthly')}>
          <div className="dash-kpi-top">
            <div>
              <div className="dash-kpi-title">Total Live Hours</div>
              <div className="dash-kpi-num">{loading ? '...' : `${totalLiveHrs} hrs`}</div>
            </div>
            <div className="pastel-icon-pill" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
              <Activity size={20} />
            </div>
          </div>
          <div className="dash-kpi-footer">
            <span>Video {videoHrs}h · Audio {audioHrs}h</span>
            <ArrowUpRight size={14} />
          </div>
        </div>
      </div>

      {/* Interactive Analytics & Revenue Graphs */}
      <div className="dash-charts-grid">
        {/* Monthly Growth Bar Chart */}
        <div className="chart-card">
          <div className="chart-card-head">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15.5 }}>
                <BarChart3 size={18} color="var(--accent)" />
                Monthly Performance ({new Date().getFullYear()})
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                YTD Live Streaming: <strong>{totalYearHrs} hrs</strong> across {stats?.totalHosts ?? 0} hosts
              </div>
            </div>

            <div className="segmented-tabs">
              <button
                type="button"
                className={`segmented-tab ${chartMetric === 'hours' ? 'active' : ''}`}
                onClick={() => setChartMetric('hours')}
              >
                Live Hours
              </button>
              <button
                type="button"
                className={`segmented-tab ${chartMetric === 'active' ? 'active' : ''}`}
                onClick={() => setChartMetric('active')}
              >
                Active Hosts
              </button>
              <button
                type="button"
                className={`segmented-tab ${chartMetric === 'talent' ? 'active' : ''}`}
                onClick={() => setChartMetric('talent')}
              >
                Total Hosts
              </button>
            </div>
          </div>

          <div className="chart-bars-wrap">
            {monthPoints.map((m) => {
              const pct = Math.max(4, Math.round((m.val / maxMonthVal) * 100));
              const unit = chartMetric === 'hours' ? 'hrs' : 'hosts';
              return (
                <div key={m.shortLabel} className="chart-bar-col">
                  <div className="chart-bar-tooltip">
                    {m.shortLabel}: {m.val} {unit}
                  </div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{ height: `${m.val === 0 ? 4 : pct}%`, opacity: m.val === 0 ? 0.25 : 1 }}
                    />
                  </div>
                  <span className="chart-bar-label">{m.shortLabel}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue (Beans) Breakdown + Video/Audio Split Donut */}
        <div className="chart-card">
          <div className="chart-card-head">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15.5 }}>
                <TrendingUp size={18} color="var(--accent)" />
                Revenue &amp; Stream Mix
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                Beans distribution by agency &amp; room type
              </div>
            </div>
          </div>

          {/* Video vs Audio SVG Donut */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
            }}
          >
            <svg width="92" height="92" viewBox="0 0 92 92" style={{ flexShrink: 0 }}>
              <circle
                cx="46"
                cy="46"
                r={donutRadius}
                fill="none"
                stroke="#ec4899"
                strokeWidth="10"
                opacity="0.25"
              />
              <circle
                cx="46"
                cy="46"
                r={donutRadius}
                fill="none"
                stroke="url(#dashDonutGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${videoStroke} ${donutCirc}`}
                transform="rotate(-90 46 46)"
              />
              <defs>
                <linearGradient id="dashDonutGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <text
                x="46"
                y="49"
                textAnchor="middle"
                fill="currentColor"
                fontSize="13"
                fontWeight="800"
              >
                {splitSum > 0 ? `${videoPct}%` : '0h'}
              </text>
            </svg>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Video size={14} color="#4f46e5" /> Video Live
                </span>
                <strong>{videoHrs} hrs</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Mic size={14} color="#ec4899" /> Voice Audio
                </span>
                <strong>{audioHrs} hrs</strong>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                Total Beans Earned: <strong style={{ color: 'var(--accent)' }}>{totalBeans.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Agency Revenue / Host Distribution Bars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Top Agencies ({totalBeans > 0 ? 'Beans Revenue' : 'Host Count'})
            </div>
            {agencyBreakdown.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '8px 0' }}>
                No agency revenue data yet. Add an Agency &amp; Hosts to see breakdown.
              </div>
            ) : (
              agencyBreakdown.map((ag) => {
                const pct =
                  totalBeans > 0
                    ? Math.max(6, Math.round((ag.beans / maxAgencyBeans) * 100))
                    : Math.max(10, Math.round((ag.hosts / maxAgencyHosts) * 100));
                return (
                  <div key={ag.code} className="agency-rev-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.8 }}>
                      <span style={{ fontWeight: 700 }}>
                        {ag.name} <span className="id-chip" style={{ fontSize: 10.5, padding: '1px 6px' }}>{ag.code}</span>
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--accent)' }}>
                        {ag.beans.toLocaleString()} Beans · {ag.hosts} Hosts
                      </span>
                    </div>
                    <div className="agency-rev-track">
                      <div className="agency-rev-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Hierarchy Pipeline + Top Earning Hosts */}
      <div className="dash-bottom-grid">
        <div className="chart-card">
          <div className="chart-card-head">
            <div>
              <div style={{ fontWeight: 800, fontSize: 15.5 }}>Your Portal Flow &amp; Quick Actions</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Click any step to manage your team
              </div>
            </div>
          </div>

          <div className="pipeline-list">
            {pipelineItems.map((p) => (
              <div key={p.step} className="pipeline-item" onClick={() => navigate(p.to)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="flow-step-num">{p.step}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.8 }}>{p.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.sub}</div>
                  </div>
                </div>
                <span className="btn btn-outline btn-sm">{p.actionLabel}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="data-surface">
          <div className="data-toolbar">
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Top Earning Hosts</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Highest beans in your scoped agencies</div>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/hosts/view')}>
              View All Hosts
            </button>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Host</th>
                  <th>Agency</th>
                  <th>Beans</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
                      Loading hosts...
                    </td>
                  </tr>
                ) : topHosts.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>
                      No hosts added yet. Add an Agency &amp; Host to track host revenue!
                    </td>
                  </tr>
                ) : (
                  topHosts.map((h, i) => (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>{i + 1}</td>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot" style={{ width: 28, height: 28, fontSize: 11.5 }}>
                            {(h.hostName || 'H').slice(0, 1).toUpperCase()}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{h.hostName}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                              {h.magicId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td><span className="id-chip">{h.agencyCode}</span></td>
                      <td style={{ fontWeight: 800, color: 'var(--accent)' }}>
                        {(Number(h.beans) || 0).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${h.status === 'approved' ? 'badge-green' : 'badge-amber'}`}>
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
