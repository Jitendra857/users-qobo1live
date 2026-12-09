import React, { useEffect, useState } from 'react';
import { Eye, Headphones, Plus, Power, Search, ShieldCheck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const StaffPage: React.FC = () => {
  const [roleFilter, setRoleFilter] = useState<'all' | 'monitor' | 'cs'>('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    role: 'monitor' as 'monitor' | 'cs',
    fullName: '',
    phone: '',
    email: '',
    magicId: '',
    country: 'India',
    password: '',
    confirmPassword: '',
  });

  const load = async (q = search) => {
    setLoading(true);
    try {
      const res = await api.get('/staff', { params: { role: 'all', search: q.trim() || undefined } });
      setItems(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load Monitor & CS staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load('');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Password and Confirm Password do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/staff', {
        role: form.role,
        fullName: form.fullName,
        phone: form.phone,
        email: form.email || undefined,
        magicId: form.magicId || undefined,
        country: form.country,
        password: form.password,
      });
      toast.success(
        `${form.role === 'monitor' ? 'Monitor ID' : 'CS Staff'} account created! They can log in via OTP or Password.`
      );
      setForm({
        role: form.role,
        fullName: '',
        phone: '',
        email: '',
        magicId: '',
        country: 'India',
        password: '',
        confirmPassword: '',
      });
      load('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create staff account');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (staff: any) => {
    const nextStatus = staff.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/staff/${staff.id}/status`, { status: nextStatus });
      toast.success(`Account ${nextStatus === 'active' ? 'activated' : 'disabled'}`);
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const monitorCount = items.filter((s) => s.role === 'monitor').length;
  const csCount = items.filter((s) => s.role === 'cs').length;
  const filtered = roleFilter === 'all' ? items : items.filter((s) => s.role === roleFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Monitor ID &amp; CS Staff</h1>
          <p className="page-subtitle">
            Create scoped Monitor ID (Live Surveillance) and CS (Customer Support) accounts without sharing Admin Panel access
          </p>
        </div>
      </div>

      {/* Create Staff Form */}
      <form className="card form-shell" onSubmit={handleSubmit} style={{ marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="section-heading">
          <span className="section-step-dot">1</span>
          Create Monitor ID or CS Account
        </div>

        <div className="role-card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: 4 }}>
          <button
            type="button"
            className={`role-select-card ${form.role === 'monitor' ? 'active' : ''}`}
            onClick={() => setForm({ ...form, role: 'monitor' })}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
              <Eye size={17} color="var(--accent)" /> Monitor ID (Users Monitor)
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              Monitor live rooms, close streams, lock voice seats, ban/unban users &amp; resolve reports.
            </div>
          </button>

          <button
            type="button"
            className={`role-select-card ${form.role === 'cs' ? 'active' : ''}`}
            onClick={() => setForm({ ...form, role: 'cs' })}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14 }}>
              <Headphones size={17} color="var(--accent)" /> CS (Customer Support)
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              Resolve Help Tickets, unban user accounts, review reports &amp; check withdrawal status.
            </div>
          </button>
        </div>

        <div className="form-grid">
          <div className="field-group">
            <label className="field-label">Full Name *</label>
            <input
              className="input"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder={form.role === 'monitor' ? 'e.g. Live Monitor 01' : 'e.g. Support Agent Priya'}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Mobile Number (for OTP Login) *</label>
            <input
              className="input"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </div>
          <div className="field-group">
            <label className="field-label">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="staff@qobo1live.in"
            />
          </div>
          <div className="field-group">
            <label className="field-label">App Monitor / Official Magic ID (Optional)</label>
            <input
              className="input"
              value={form.magicId}
              onChange={(e) => setForm({ ...form, magicId: e.target.value })}
              placeholder="e.g. idc998877"
            />
          </div>
          <div className="field-group">
            <label className="field-label">Country *</label>
            <input
              className="input"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Password *</label>
            <input
              className="input"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Create password"
            />
          </div>
          <div className="field-group">
            <label className="field-label">Confirm Password *</label>
            <input
              className="input"
              type="password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Confirm password"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <Plus size={16} /> {loading ? 'Creating...' : `Create ${form.role === 'monitor' ? 'Monitor ID' : 'CS Account'}`}
          </button>
        </div>
      </form>

      {/* Staff List */}
      <div className="data-surface">
        <div className="data-toolbar">
          <div className="segmented-tabs">
            {(
              [
                { key: 'all', label: 'All Staff', count: items.length },
                { key: 'monitor', label: 'Monitor IDs', count: monitorCount },
                { key: 'cs', label: 'CS Support', count: csCount },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                className={`segmented-tab ${roleFilter === t.key ? 'active' : ''}`}
                onClick={() => setRoleFilter(t.key)}
              >
                {t.label}
                <span className="tab-count">{t.count}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(search);
            }}
            style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: 400 }}
          >
            <div className="search-input-wrap">
              <Search size={15} className="search-input-icon" />
              <input
                className="input"
                placeholder="Search name, phone, Magic ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
          </form>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Staff Name</th>
                <th>Role</th>
                <th>Phone</th>
                <th>App Magic ID</th>
                <th>Country</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32 }}>Loading staff...</td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring"><Users size={22} /></div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>No Monitor or CS accounts yet</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Use the form above to add a Monitor ID or Customer Support staff login.
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((s, idx) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(s.fullName || 'S').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{s.fullName}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{s.email || s.username}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${s.role === 'monitor' ? 'badge-indigo' : 'badge-amber'}`}>
                        {s.role === 'monitor' ? 'Monitor ID' : 'CS Staff'}
                      </span>
                    </td>
                    <td><span className="id-chip">{s.phone || '-'}</span></td>
                    <td>{s.magicId ? <span className="id-chip">{s.magicId}</span> : '-'}</td>
                    <td>{s.country || '-'}</td>
                    <td>
                      <span className={`badge ${s.status === 'active' ? 'badge-green' : 'badge-red'}`}>
                        {s.status === 'active' ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(s)}>
                        <Power size={13} /> {s.status === 'active' ? 'Disable' : 'Enable'}
                      </button>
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
