import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, resolveMediaUrl } from '../services/api';
import { PortalRole, useAuth } from '../context/AuthContext';

interface MembersPageProps {
  roleFilter: PortalRole | 'staff';
  mode?: 'add' | 'view' | 'both';
  title: string;
}

export const MembersPage: React.FC<MembersPageProps> = ({ roleFilter, mode = 'both', title }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState<any[]>([]);
  const [bdmList, setBdmList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [selectedRole, setSelectedRole] = useState<PortalRole>(
    roleFilter === 'staff' ? 'cs' : roleFilter
  );
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    magicId: '',
    country: 'India',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    parentId: '',
  });
  const [docFront, setDocFront] = useState<File | null>(null);
  const [docBack, setDocBack] = useState<File | null>(null);

  const loadMembers = async () => {
    setLoading(true);
    try {
      if (roleFilter === 'staff') {
        const [csRes, monRes] = await Promise.all([
          api.get('/members', { params: { role: 'cs', search: search || undefined } }),
          api.get('/members', { params: { role: 'monitor', search: search || undefined } }),
        ]);
        setMembers([...(csRes.data.data || []), ...(monRes.data.data || [])]);
      } else {
        const res = await api.get('/members', { params: { role: roleFilter, search: search || undefined } });
        setMembers(res.data.data || []);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedRole(roleFilter === 'staff' ? 'cs' : roleFilter);
    if (mode !== 'add') loadMembers();
    if (roleFilter === 'bd' && user?.role === 'super_admin') {
      api.get('/members', { params: { role: 'country_manager' } }).then((res) => setBdmList(res.data.data || [])).catch(() => {});
    }
  }, [roleFilter, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Password and Confirm Password do not match');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('role', selectedRole);
      fd.append('fullName', form.fullName);
      fd.append('username', form.username);
      fd.append('magicId', form.magicId);
      fd.append('country', form.country);
      fd.append('phone', form.phone);
      fd.append('email', form.email);
      fd.append('password', form.password);
      if (form.parentId) fd.append('parentId', form.parentId);
      if (docFront) fd.append('docFront', docFront);
      if (docBack) fd.append('docBack', docBack);

      await api.post('/members', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Account created successfully!');
      setForm({
        fullName: '', username: '', magicId: '', country: 'India',
        phone: '', email: '', password: '', confirmPassword: '', parentId: '',
      });
      setDocFront(null);
      setDocBack(null);
      if (mode === 'add') {
        navigate('/bd/view');
      } else {
        loadMembers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (m: any) => {
    try {
      const nextStatus = m.status === 'active' ? 'inactive' : 'active';
      await api.patch(`/members/${m.id}/status`, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      loadMembers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">Manage role-based portal accounts &amp; KYC documents</p>
        </div>
      </div>

      {(mode === 'add' || mode === 'both') && (
        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Create New Account</div>
          <div className="form-grid">
            {roleFilter === 'staff' && (
              <div className="field-group">
                <label className="field-label">Role *</label>
                <select className="select" value={selectedRole} onChange={(e) => setSelectedRole(e.target.value as PortalRole)}>
                  <option value="cs">Customer Support (CS)</option>
                  <option value="monitor">Users Monitor</option>
                </select>
              </div>
            )}
            {roleFilter === 'bd' && user?.role === 'super_admin' && (
              <div className="field-group">
                <label className="field-label">Country Manager (BDM)</label>
                <select className="select" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}>
                  <option value="">-- Direct under Super Admin --</option>
                  {bdmList.map((b) => (
                    <option key={b.id} value={b.id}>{b.fullName} ({b.country})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="field-group">
              <label className="field-label">Full Name *</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">User Name *</label>
              <input className="input" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Magic ID</label>
              <input className="input" value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Country *</label>
              <input className="input" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Phone *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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

          <div className="form-grid">
            <label className="dropzone">
              <Upload size={20} />
              <div style={{ fontWeight: 600, fontSize: 13 }}>Document Front</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docFront ? docFront.name : 'Click to select image'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => setDocFront(e.target.files?.[0] || null)} />
            </label>
            <label className="dropzone">
              <Upload size={20} />
              <div style={{ fontWeight: 600, fontSize: 13 }}>Document Back</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docBack ? docBack.name : 'Click to select image'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => setDocBack(e.target.files?.[0] || null)} />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      {mode !== 'add' && (
        <>
          <div className="card" style={{ marginBottom: 14, display: 'flex', gap: 10 }}>
            <input
              className="input"
              placeholder="Search name, username, magic ID, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-primary" onClick={loadMembers}>
              <Search size={15} /> Search
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Sr</th>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Parent</th>
                  <th>Country</th>
                  <th>Phone</th>
                  <th>Docs</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
                ) : members.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No accounts found</td></tr>
                ) : (
                  members.map((m, idx) => (
                    <tr key={m.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{m.fullName}</td>
                      <td>{m.username}</td>
                      <td><span className="badge badge-indigo">{m.role.replace('_', ' ')}</span></td>
                      <td>{m.parentName}</td>
                      <td>{m.country || '-'}</td>
                      <td>{m.phone || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {m.docFront && (
                            <a href={resolveMediaUrl(m.docFront)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Front</a>
                          )}
                          {m.docBack && (
                            <a href={resolveMediaUrl(m.docBack)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Back</a>
                          )}
                        </div>
                      </td>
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
        </>
      )}
    </div>
  );
};
