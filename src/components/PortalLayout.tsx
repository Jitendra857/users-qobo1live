import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Radio,
  Shield,
  Sun,
  UserCheck,
  UserPlus,
  Users,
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
  super_admin: 'Super Admin',
  bd: 'Bady (BD)',
  agency: 'Agency',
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
      label: 'Bady Hiring',
      icon: <Briefcase size={18} />,
      roles: ['admin', 'super_admin'],
      children: [
        { label: 'Add Bady', path: '/bady/add', icon: <UserPlus size={15} /> },
        { label: 'My Badys', path: '/bady/view', icon: <Users size={15} /> },
      ],
    },
    {
      label: 'Agencies',
      icon: <Building2 size={18} />,
      roles: ['admin', 'super_admin', 'bd'],
      children: [
        { label: 'Add Agency', path: '/agencies/add', icon: <UserPlus size={15} /> },
        { label: 'My Agencies', path: '/agencies/view', icon: <Building2 size={15} /> },
      ],
    },
    {
      label: 'Hosts',
      icon: <Users size={18} />,
      children: [
        { label: 'Add Host', path: '/hosts/add', icon: <UserPlus size={15} /> },
        { label: 'My Hosts', path: '/hosts/view', icon: <UserCheck size={15} /> },
      ],
    },
    {
      label: 'Live Tracking',
      icon: <Activity size={18} />,
      children: [
        { label: 'Live Now', path: '/live/now', icon: <Radio size={15} /> },
        { label: 'Live Data & Beans', path: '/live/data', icon: <Activity size={15} /> },
        { label: 'Monthly Reports', path: '/reports/monthly', icon: <CalendarDays size={15} /> },
      ],
    },
    {
      label: 'Super Admins',
      path: '/super-admins',
      icon: <Shield size={18} />,
      roles: ['admin'],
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
              <span style={{ fontSize: 15.5 }}>Qobo1live Portal</span>
              <span className="badge badge-indigo" style={{ marginLeft: 8, fontSize: 11 }}>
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
                : user.role === 'super_admin'
                ? 'Your Badys, Agencies & Hosts'
                : user.role === 'bd'
                ? 'Your added Agencies & Hosts'
                : `Only Agency ${user.agencyCode || ''} Hosts`}
            </div>
          </div>
        </aside>

        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
};
