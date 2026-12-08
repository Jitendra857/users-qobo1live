import React, { useEffect, useState } from 'react';
import { Search, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const SuperAdminsPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    country: 'India',
    password: '',
    confirmPassword: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/super-admins', { params: { search: search || undefined } });
      setItems(res.data.data || []);
    } catch {
      toast.error('Failed to load Super Admins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/super-admins', {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        country: form.country,
        password: form.password,
      });
      toast.success('Super Admin created! They can log in with Mobile OTP or Email/Password.');
      setForm({ fullName: '', phone: '', email: '', country: 'India', password: '', confirmPassword: '' });
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create Super Admin');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (m: any) => {
    const nextStatus = m.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/super-admins/${m.id}/status`, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      load();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Super Admins</h1>
          <p className="page-subtitle">Create Super Admin logins — each Super Admin sees only their own Agencies &amp; Hosts</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="section-heading">Add Super Admin Account</div>
        <div className="form-grid">
          <div className="field-group">
            <label className="field-label">Full Name *</label>
            <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div className="field-group">
            <label className="field-label">Mobile Number (for OTP Login) *</label>
            <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile number" />
          </div>
          <div className="field-group">
            <label className="field-label">Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="field-group">
            <label className="field-label">Country</label>
            <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </div>
          <div className="field-group">
            <label className="field-label">Password *</label>
            <input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="field-group">
            <label className="field-label">Confirm Password *</label>
            <input className="input" type="password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <Shield size={15} /> Create Super Admin
          </button>
        </div>
      </form>

      <div className="card" style={{ marginBottom: 14, display: 'flex', gap: 10 }}>
        <input className="input" placeholder="Search by name, phone, username..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={load}><Search size={15} /> Search</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Username / Email</th>
              <th>Country</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-secondary)' }}>No Super Admins created yet</td></tr>
            ) : (
              items.map((m, idx) => (
                <tr key={m.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(m.fullName || 'S').slice(0, 1).toUpperCase()}</span>
                      <span>{m.fullName}</span>
                    </div>
                  </td>
                  <td>{m.phone || '-'}</td>
                  <td>{m.email || m.username}</td>
                  <td>{m.country || '-'}</td>
                  <td>
                    <span className={`badge ${m.status === 'active' ? 'badge-green' : 'badge-red'}`}>{m.status}</span>
                  </td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(m)}>
                      {m.status === 'active' ? 'Disable' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
