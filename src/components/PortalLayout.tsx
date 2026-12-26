import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Eye,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Radio,
  Shield,
  ShieldAlert,
  Sun,
  UserCheck,
  UserPlus,
  Users,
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
  admin: 'Admin',
  official: 'Official User',
  super_admin: 'Super Admin',
  bd: 'Bady (BD)',
  agency: 'Agency',
  monitor: 'Monitor ID',
  cs: 'CS Support',
};

export const PortalLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'Bady Hiring': true,
    Agencies: true,
    Hosts: true,
    'Live Tracking': true,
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
    return roles.includes(user.role);
  };

  const menu: MenuItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    {
      label: 'Super Admins',
      path: '/super-admins',
      icon: <Shield size={18} />,
      roles: ['admin', 'official'],
    },
    {
      label: 'Bady Hiring',
      icon: <Briefcase size={18} />,
      roles: ['admin', 'official', 'super_admin'],
      children: [
        { label: 'Add Bady', path: '/bady/add', icon: <UserPlus size={15} /> },
        { label: 'My Badys', path: '/bady/view', icon: <Users size={15} /> },
      ],
    },
    {
      label: 'Agencies',
      icon: <Building2 size={18} />,
      roles: ['admin', 'official', 'super_admin', 'bd'],
      children: [
        { label: 'Add Agency', path: '/agencies/add', icon: <UserPlus size={15} /> },
        { label: 'My Agencies', path: '/agencies/view', icon: <Building2 size={15} /> },
      ],
    },
    {
      label: 'Hosts',
      icon: <Users size={18} />,
      roles: ['admin', 'official', 'super_admin', 'bd', 'agency'],
      children: [
        { label: 'Add Host', path: '/hosts/add', icon: <UserPlus size={15} />, roles: ['admin', 'official', 'bd', 'agency'] },
        { label: 'My Hosts', path: '/hosts/view', icon: <UserCheck size={15} /> },
      ],
    },
    {
      label: 'Live Tracking',
      icon: <Activity size={18} />,
      roles: ['admin', 'official', 'super_admin', 'bd', 'agency'],
      children: [
        { label: 'Live Now', path: '/live/now', icon: <Radio size={15} /> },
        { label: 'Live Data & Beans', path: '/live/data', icon: <Activity size={15} /> },
        { label: 'Monthly Reports', path: '/reports/monthly', icon: <CalendarDays size={15} /> },
      ],
    },
    {
      label: 'Withdrawals',
      path: '/withdrawals',
      icon: <Wallet size={18} />,
      roles: ['admin', 'official', 'bd', 'agency'],
    },
    {
      label: 'Transactions',
      path: '/transactions',
      icon: <ArrowLeftRight size={18} />,
      roles: ['admin', 'official', 'agency'],
    },
    {
      label: 'Monitor Desk',
      path: '/monitor',
      icon: <Eye size={18} />,
      roles: ['admin', 'official', 'monitor'],
    },
    {
      label: 'CS Help Desk',
      path: '/cs-support',
      icon: <Headphones size={18} />,
      roles: ['admin', 'official', 'cs'],
    },
    {
      label: 'Monitor & CS Staff',
      path: '/staff/monitor-cs',
      icon: <ShieldAlert size={18} />,
      roles: ['admin', 'official'],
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>Qobo1live Portal</span>
              <span className="role-pill">
                <span className="role-pill-dot" />
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <button type="button" className="icon-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <button
            type="button"
            className="profile-pill-btn"
            onClick={() => setProfileOpen((v) => !v)}
          >
            <span className="profile-avatar">
              {user.fullName.slice(0, 1).toUpperCase()}
            </span>
            <span>{user.fullName}</span>
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div style={{ padding: '6px 8px', borderBottom: '1px solid var(--border-color)', marginBottom: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{user.fullName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {user.phone || user.username} {user.country ? `• ${user.country}` : ''}
                </div>
                {user.agencyCode && (
                  <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                    Agency Code: {user.agencyCode}
                  </div>
                )}
              </div>
              <button
                type="button"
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
              padding: '4px 6px 8px',
              marginBottom: 4,
            }}
          >
            <span className="sidebar-section-title" style={{ padding: 0 }}>
              Partner Menu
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
                  type="button"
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
                  type="button"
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
                        type="button"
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
              {ROLE_LABELS[user.role]} View
            </div>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              {user.role === 'admin'
                ? 'Full partner hierarchy tracking'
                : user.role === 'official'
                ? 'Super Admins, Badys, Agencies, Staff & Desk'
                : user.role === 'super_admin'
                ? 'Add & track Badys, Agencies & Hosts'
                : user.role === 'bd'
                ? 'Your added Agencies & Hosts'
                : user.role === 'monitor'
                ? 'Live rooms surveillance & user safety'
                : user.role === 'cs'
                ? 'Help tickets, unbans & payouts view'
                : `Only Agency ${user.agencyCode || ''} Hosts`}
            </div>
          </div>
        </aside>

        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
};
