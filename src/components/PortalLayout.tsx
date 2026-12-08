import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Moon,
  Radio,
  Sun,
  Tag,
  UserCheck,
  UserPlus,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { PortalRole, useAuth } from '../context/AuthContext';

interface MenuItem {
  label: string;
  path?: string;
  icon: React.ReactNode;
  roles?: PortalRole[];
  children?: Array<{ label: string; path: string; icon: React.ReactNode; roles?: PortalRole[] }>;
}

const ROLE_LABELS: Record<PortalRole, string> = {
  super_admin: 'Portal Manager',
  country_manager: 'Country Manager (BDM)',
  bd: 'Business Development (BD)',
  agency: 'Agency Panel',
  cs: 'Support',
  monitor: 'Monitor',
};

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'Live Management': true,
    Agencies: false,
    'Business Development': false,
  });

  if (!user) return null;

  const toggleSidebar = () => {
    if (window.innerWidth <= 960) {
      setMobileOpen((v) => !v);
    } else {
      setDesktopCollapsed((v) => !v);
    }
  };

  const canSee = (roles?: PortalRole[]) => {
    if (!roles || roles.length === 0) return true;
    return user.role === 'super_admin' || roles.includes(user.role);
  };

  // Matches the exact client video menu + strictly team-scoped Hiring & Withdrawals view
  const menu: MenuItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    {
      label: 'Live Management',
      icon: <Radio size={18} />,
      children: [
        { label: 'Live Video', path: '/live/video', icon: <Video size={15} /> },
        { label: 'Voice Room', path: '/live/voice-room', icon: <Mic size={15} /> },
        { label: 'Live End Video', path: '/live/end-video', icon: <Video size={15} /> },
        { label: 'Live End Audio', path: '/live/end-audio', icon: <Mic size={15} /> },
        { label: 'All Live Data', path: '/live/all-data', icon: <Activity size={15} /> },
        { label: 'Video Live Data', path: '/live/video-data', icon: <Video size={15} /> },
        { label: 'Audio Live Data', path: '/live/audio-data', icon: <Mic size={15} /> },
        { label: 'Live Time Reward Users', path: '/live/rewards', icon: <Award size={15} /> },
      ],
    },
    {
      label: 'Broadcast Management',
      path: '/broadcasts',
      icon: <UserCheck size={18} />,
    },
    {
      label: 'Agencies',
      icon: <Building2 size={18} />,
      roles: ['super_admin', 'country_manager', 'bd'],
      children: [
        { label: 'Add Agency', path: '/agencies/add', icon: <UserPlus size={15} /> },
        { label: 'View Agencies', path: '/agencies/view', icon: <Building2 size={15} /> },
      ],
    },
    {
      label: 'Business Development',
      icon: <Users size={18} />,
      roles: ['super_admin', 'country_manager'],
      children: [
        { label: 'Add Business Development', path: '/bd/add', icon: <UserPlus size={15} /> },
        { label: 'View Business Development', path: '/bd/view', icon: <Users size={15} /> },
        {
          label: 'Country Managers (BDM)',
          path: '/country-managers',
          icon: <Globe2 size={15} />,
          roles: ['super_admin'],
        },
      ],
    },
    {
      label: 'Anchor Tags',
      path: '/anchor-tags',
      icon: <Tag size={18} />,
      roles: ['super_admin', 'country_manager', 'bd'],
    },
    {
      label: 'Monthly Reports',
      path: '/monthly-reports',
      icon: <CalendarDays size={18} />,
    },
    {
      label: 'Users Hiring',
      path: '/hiring-requests',
      icon: <UserPlus size={18} />,
      roles: ['super_admin', 'country_manager', 'bd'],
    },
    {
      label: 'Team Withdrawals',
      path: '/withdrawals',
      icon: <Wallet size={18} />,
    },
  ];

  const handleNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <div className="portal-shell">
      <header className="portal-topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleSidebar}
            title="Toggle Menu"
            aria-label="Toggle Menu"
          >
            <Menu size={18} />
          </button>
          <div className="brand-badge">
            <div className="brand-icon">Q1</div>
            <div>
              <span style={{ fontSize: 15.5 }}>BDM Panel</span>
              <span className="badge badge-indigo" style={{ marginLeft: 8, fontSize: 11 }}>
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <button className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <button
            className="btn btn-outline btn-sm"
            onClick={() => setProfileOpen((v) => !v)}
            style={{ borderRadius: 999, paddingLeft: 6, paddingRight: 12 }}
          >
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {user.fullName.slice(0, 1).toUpperCase()}
            </span>
            <span>{user.fullName}</span>
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-color)', marginBottom: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{user.fullName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  @{user.username} {user.country ? `• ${user.country}` : ''}
                </div>
                {user.agencyCode && (
                  <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                    Agency Code: {user.agencyCode}
                  </div>
                )}
              </div>
              <button
                className="nav-item"
                style={{ color: '#dc2626', padding: '8px 10px' }}
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                <span className="nav-left">
                  <LogOut size={16} /> Logout
                </span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />

      <div className="portal-body">
        <aside className={`portal-sidebar ${mobileOpen ? 'open' : ''} ${desktopCollapsed ? 'collapsed' : ''}`}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '4px 8px 10px',
              borderBottom: '1px solid var(--border-color)',
              marginBottom: 8,
            }}
          >
            <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              Navigation
            </span>
            {mobileOpen && (
              <button type="button" className="icon-btn" onClick={() => setMobileOpen(false)}>
                <X size={16} />
              </button>
            )}
          </div>

          {menu.filter((m) => canSee(m.roles)).map((item) => {
            if (!item.children) {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.label}
                  className={`nav-item ${active ? 'active' : ''}`}
                  onClick={() => handleNav(item.path!)}
                >
                  <span className="nav-left">
                    {item.icon}
                    {item.label}
                  </span>
                </button>
              );
            }

            const visibleChildren = item.children.filter((c) => canSee(c.roles));
            if (visibleChildren.length === 0) return null;
            const isOpen = !!expanded[item.label];

            return (
              <div key={item.label}>
                <button
                  className="nav-group-btn"
                  onClick={() => setExpanded((prev) => ({ ...prev, [item.label]: !prev[item.label] }))}
                >
                  <span className="nav-left">
                    {item.icon}
                    {item.label}
                  </span>
                  {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {isOpen && (
                  <div className="nav-sublist">
                    {visibleChildren.map((sub) => (
                      <button
                        key={sub.path}
                        className={`nav-subitem ${location.pathname === sub.path ? 'active' : ''}`}
                        onClick={() => handleNav(sub.path)}
                      >
                        {sub.icon}
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="sidebar-scope-card">
            <div style={{ fontWeight: 700, color: 'var(--accent)', marginBottom: 2 }}>
              {ROLE_LABELS[user.role] || user.role}
            </div>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {user.role === 'super_admin'
                ? 'Manage Country Managers, BDs & Agencies'
                : 'Isolated View • Only your team data is visible'}
            </div>
          </div>
        </aside>

        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
};
