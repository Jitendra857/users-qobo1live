import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Clock, Eye, EyeOff, Plus, Search, UserCheck, UserPlus, UserX, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const HostsPage: React.FC<{ mode: 'add' | 'view' }> = ({ mode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [status, setStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [allHosts, setAllHosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    userId: '',
    hostName: '',
    whatsapp: '',
    country: 'India',
    agencyCode: user?.agencyCode || '',
    password: '',
  });

  const loadHosts = async (query = search) => {
    setLoading(true);
    try {
      const res = await api.get('/hosts', { params: { status: 'all', search: query.trim() || undefined } });
      setAllHosts(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load hosts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'view') {
      loadHosts('');
    } else if (user?.role !== 'agency') {
      api
        .get('/agencies')
        .then((res) => {
          const list = res.data.data || [];
          setAgencies(list);
          if (list.length > 0 && !form.agencyCode) {
            setForm((prev) => ({ ...prev, agencyCode: list[0].code }));
          }
        })
        .catch(() => {});
    }
  }, [mode]);

  const handleLookup = async () => {
    if (lookupQuery.trim().length < 3) {
      toast.error('Enter at least 3 characters (Magic ID, Phone, or Name)');
      return;
    }
    try {
      const res = await api.get('/hosts/lookup', { params: { q: lookupQuery } });
      const list = res.data.data || [];
      setLookupResults(list);
      if (list.length === 0) toast('No matching app user found');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lookup failed');
    }
  };

  const selectUser = (u: any) => {
    setForm((prev) => ({
      ...prev,
      userId: u.id,
      hostName: u.name || prev.hostName,
      country: u.country || prev.country,
    }));
    toast.success(`Selected ${u.name || u.id}`);
  };

  const handleAddHost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.userId.trim() && !form.whatsapp.trim()) {
      toast.error('Please select an existing app user OR enter Host Mobile Number');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/hosts/add', form);
      const added = res.data?.data;
      toast.success(
        added?.magicId
          ? `Host added! Magic ID: ${added.magicId} — Host can log into Mobile App using their Mobile Number${added.hasPassword ? ' & Password or OTP' : ' & OTP'}.`
          : 'Host added to agency successfully!'
      );
      navigate('/hosts/view');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add host');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/hosts/${id}/process`, { status: nextStatus });
      toast.success(`Host ${nextStatus}`);
      loadHosts();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (mode === 'add') {
    return (
      <div className="form-shell">
        <div className="page-header">
          <div>
            <h1 className="page-title">Add Host</h1>
            <p className="page-subtitle">Search any Qobo1live user by Magic ID, Phone, or Name and add to your agency</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/hosts/view')}>
            <ArrowLeft size={15} /> View Hosts
          </button>
        </div>

        <div className="card" style={{ marginBottom: 18 }}>
          <div className="section-heading" style={{ marginBottom: 14 }}>
            <span className="section-step-dot">1</span>
            Find Existing App User (Optional)
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div className="search-input-wrap">
              <Search size={15} className="search-input-icon" />
              <input
                className="input"
                placeholder="Enter Magic ID (idc...), Phone Number, or Name..."
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-primary" onClick={handleLookup}>
              <Search size={15} /> Find User
            </button>
          </div>

          {lookupResults.length > 0 && (
            <div className="table-wrap" style={{ marginTop: 14 }}>
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Magic ID</th>
                    <th>Country</th>
                    <th>Current Agency</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lookupResults.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className="avatar-chip">
                          <span className="avatar-dot">{(u.name || 'U').slice(0, 1).toUpperCase()}</span>
                          <span style={{ fontWeight: 700 }}>{u.name || 'Unnamed'}</span>
                        </div>
                      </td>
                      <td><span className="id-chip">{u.id}</span></td>
                      <td>{u.country || '-'}</td>
                      <td>{u.agencyCode || 'None'}</td>
                      <td>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => selectUser(u)}>
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <form className="card" onSubmit={handleAddHost} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-heading">
            <span className="section-step-dot">2</span>
            Host Details &amp; Mobile App Login
          </div>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: form.userId ? 'rgba(22, 163, 74, 0.08)' : 'var(--accent-soft)',
              border: `1px solid ${form.userId ? 'rgba(22, 163, 74, 0.25)' : 'rgba(79, 70, 229, 0.22)'}`,
              fontSize: 12.5,
            }}
          >
            {form.userId ? (
              <span>
                <strong>Existing App User Selected ({form.userId}):</strong> Host can log into the Mobile App using their existing login — or enter a Password below if you want to set/reset their Mobile App password.
              </span>
            ) : (
              <span>
                <strong>Manual Host Creation:</strong> Enter Host Mobile Number &amp; Mobile App Password below so the Host can immediately log into the Mobile App using Phone + Password or OTP.
              </span>
            )}
          </div>
          <div className="form-grid">
            {user?.role !== 'agency' && (
              <div className="field-group">
                <label className="field-label">Select Agency *</label>
                <select
                  className="select"
                  required
                  value={form.agencyCode}
                  onChange={(e) => setForm({ ...form, agencyCode: e.target.value })}
                >
                  <option value="">-- Choose Agency --</option>
                  {agencies.map((a) => (
                    <option key={a.id} value={a.code}>
                      {a.name} ({a.code})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="field-group">
              <label className="field-label">User ID / Magic ID</label>
              <input
                className="input"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                placeholder="idc... (auto-filled when selected above)"
              />
            </div>
            <div className="field-group">
              <label className="field-label">Host Name *</label>
              <input
                className="input"
                required
                value={form.hostName}
                onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                placeholder="Host display name"
              />
            </div>
            <div className="field-group">
              <label className="field-label">
                Mobile Number / WhatsApp {!form.userId ? '*' : '(Optional)'}
              </label>
              <input
                className="input"
                required={!form.userId}
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="10-digit mobile number for Mobile App login"
              />
            </div>
            <div className="field-group">
              <label className="field-label">Country</label>
              <input
                className="input"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">
                Mobile App Password {form.userId ? '(Optional)' : '(Recommended)'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Set password for Mobile App login"
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/hosts/view')}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              <UserPlus size={15} /> {loading ? 'Adding Host...' : 'Add Host to Agency'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const approvedCount = allHosts.filter((h) => h.status === 'approved').length;
  const pendingCount = allHosts.filter((h) => h.status === 'pending').length;
  const rejectedCount = allHosts.filter((h) => h.status === 'rejected').length;
  const filteredHosts =
    status === 'all' ? allHosts : allHosts.filter((h) => h.status === status);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Hosts</h1>
          <p className="page-subtitle">Manage host approvals and track talent across your agencies</p>
        </div>
        {user?.role !== 'super_admin' && (
          <button className="btn btn-primary" onClick={() => navigate('/hosts/add')}>
            <Plus size={15} /> Add Host
          </button>
        )}
      </div>

      <div className="listing-kpi-strip">
        <div
          className={`listing-kpi-card clickable ${status === 'all' ? 'active-ring' : ''}`}
          onClick={() => setStatus('all')}
        >
          <div>
            <div className="listing-kpi-label">Total Hosts</div>
            <div className="listing-kpi-val">{allHosts.length}</div>
            <div className="listing-kpi-sub">Across your agencies</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Users size={19} />
          </div>
        </div>

        <div
          className={`listing-kpi-card clickable ${status === 'approved' ? 'active-ring' : ''}`}
          onClick={() => setStatus('approved')}
        >
          <div>
            <div className="listing-kpi-label">Approved Hosts</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>{approvedCount}</div>
            <div className="listing-kpi-sub">Active live talent</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
            <UserCheck size={19} />
          </div>
        </div>

        <div
          className={`listing-kpi-card clickable ${status === 'pending' ? 'active-ring' : ''}`}
          onClick={() => setStatus('pending')}
        >
          <div>
            <div className="listing-kpi-label">Pending Approval</div>
            <div className="listing-kpi-val" style={{ color: '#d97706' }}>{pendingCount}</div>
            <div className="listing-kpi-sub">Needs review</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#b45309' }}>
            <Clock size={19} />
          </div>
        </div>

        <div
          className={`listing-kpi-card clickable ${status === 'rejected' ? 'active-ring' : ''}`}
          onClick={() => setStatus('rejected')}
        >
          <div>
            <div className="listing-kpi-label">Rejected</div>
            <div className="listing-kpi-val" style={{ color: '#dc2626' }}>{rejectedCount}</div>
            <div className="listing-kpi-sub">Declined hosts</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fee2e2', color: '#b91c1c' }}>
            <UserX size={19} />
          </div>
        </div>
      </div>

      <div className="data-surface">
        <div className="data-toolbar">
          <div className="segmented-tabs">
            {(
              [
                { key: 'all', label: 'All', count: allHosts.length },
                { key: 'approved', label: 'Approved', count: approvedCount },
                { key: 'pending', label: 'Pending', count: pendingCount },
                { key: 'rejected', label: 'Rejected', count: rejectedCount },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                className={`segmented-tab ${status === t.key ? 'active' : ''}`}
                onClick={() => setStatus(t.key)}
              >
                {t.label}
                <span className="tab-count">{t.count}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadHosts(search);
            }}
            style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: 420 }}
          >
            <div className="search-input-wrap">
              <Search size={15} className="search-input-icon" />
              <input
                className="input"
                placeholder="Search host name, Magic ID, agency code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Host</th>
                <th>Agency</th>
                <th>Country</th>
                <th>WhatsApp</th>
                <th>Beans</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
                    Loading hosts...
                  </td>
                </tr>
              ) : filteredHosts.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring">
                        <Users size={24} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>No hosts found</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Add a host directly or check another status filter.
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/hosts/add')}>
                        <Plus size={14} /> Add Host
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredHosts.map((h, idx) => (
                  <tr key={h.id}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(h.hostName || 'H').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{h.hostName}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{h.magicId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{h.agencyName}</div>
                      <span className="id-chip">{h.agencyCode}</span>
                    </td>
                    <td>{h.country}</td>
                    <td>{h.whatsapp || '-'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{h.beans?.toLocaleString() || 0}</td>
                    <td>
                      <span className={`badge ${h.status === 'approved' ? 'badge-green' : h.status === 'rejected' ? 'badge-red' : 'badge-amber'}`}>
                        {h.status}
                      </span>
                    </td>
                    <td>
                      {h.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleProcess(h.id, 'approved')}>
                            <Check size={13} /> Approve
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleProcess(h.id, 'rejected')}>
                            <X size={13} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>Active</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
