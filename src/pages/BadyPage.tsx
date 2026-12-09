import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Plus, Search, Upload, UserCheck, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const BadyPage: React.FC<{ mode: 'add' | 'view' }> = ({ mode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [badys, setBadys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    country: 'India',
    magicId: '',
    experience: '',
    password: '',
    confirmPassword: '',
  });
  const [docFront, setDocFront] = useState<File | null>(null);
  const [docBack, setDocBack] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');

  const shareLink = `${window.location.origin}/bady-apply?ref=${encodeURIComponent(user?.id || '')}`;

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast.success('Bady hiring share link copied!');
  };

  const handleFileSelect = (side: 'front' | 'back', file: File | null) => {
    if (side === 'front') {
      setDocFront(file);
      setFrontPreview(file ? URL.createObjectURL(file) : '');
    } else {
      setDocBack(file);
      setBackPreview(file ? URL.createObjectURL(file) : '');
    }
  };

  const loadBadys = async () => {
    setLoading(true);
    try {
      const res = await api.get('/badys', { params: { status, search: search || undefined } });
      setBadys(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load Badys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'view') loadBadys();
  }, [mode, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Password and Confirm Password do not match');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'confirmPassword' && v) fd.append(k, v);
      });
      if (docFront) fd.append('docFront', docFront);
      if (docBack) fd.append('docBack', docBack);

      await api.post('/badys', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Bady added & auto-approved! They can log in immediately.');
      navigate('/bady/view');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add Bady');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/badys/${id}/process`, { status: nextStatus });
      toast.success(`Bady ${nextStatus}`);
      loadBadys();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (mode === 'add') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Hire Bady (Manual — Auto Approved)</h1>
            <p className="page-subtitle">Directly onboard a Bady (BD). Manual additions are approved immediately.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={copyShareLink}>
              <Copy size={15} /> Copy Share Link
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/bady/view')}>
              <ArrowLeft size={15} /> View Badys
            </button>
          </div>
        </div>

        <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-heading">1. Bady Profile &amp; Login Credentials</div>
          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">Full Name *</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Bady full name" />
            </div>
            <div className="field-group">
              <label className="field-label">Mobile Number (for OTP Login) *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile number" />
            </div>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="bady@example.com" />
            </div>
            <div className="field-group">
              <label className="field-label">Country *</label>
              <input className="input" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Magic ID (Optional)</label>
              <input className="input" value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Experience / Notes</label>
              <input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Optional notes" />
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

          <div className="section-heading">2. KYC Documents (Optional)</div>
          <div className="form-grid">
            <label className="dropzone">
              {frontPreview ? (
                <img src={frontPreview} alt="Document Front" style={{ maxHeight: 110, borderRadius: 8, objectFit: 'cover' }} />
              ) : (
                <Upload size={22} />
              )}
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Front</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docFront ? docFront.name : 'Click to select front ID'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('front', e.target.files?.[0] || null)} />
            </label>
            <label className="dropzone">
              {backPreview ? (
                <img src={backPreview} alt="Document Back" style={{ maxHeight: 110, borderRadius: 8, objectFit: 'cover' }} />
              ) : (
                <Upload size={22} />
              )}
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Back</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docBack ? docBack.name : 'Click to select back ID'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('back', e.target.files?.[0] || null)} />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Adding Bady...' : 'Add & Auto-Approve Bady'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const pendingCount = badys.filter((b) => b.status === 'pending').length;
  const activeCount = badys.filter((b) => b.status === 'active').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Badys (BD Management)</h1>
          <p className="page-subtitle">Approve share-link Bady applications or add Badys manually</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={copyShareLink}>
            <Copy size={15} /> Copy Bady Hiring Link
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/bady/add')}>
            <Plus size={15} /> Add Bady
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ fontSize: 13 }}>
          <span style={{ fontWeight: 700, color: 'var(--accent)' }}>Shareable Bady Form Link:</span>{' '}
          <span className="id-chip" style={{ userSelect: 'all' }}>{shareLink}</span>
        </div>
        <button className="btn btn-outline btn-sm" onClick={copyShareLink}>
          <Copy size={13} /> Copy Link
        </button>
      </div>

      <div className="listing-kpi-strip">
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Active Badys</div>
            <div className="listing-kpi-val">{activeCount}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#166534' }}>
            <UserCheck size={18} />
          </div>
        </div>
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Pending Approval</div>
            <div className="listing-kpi-val" style={{ color: '#d97706' }}>{pendingCount}</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fef3c7', color: '#92400e' }}>
            <Users size={18} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <select className="select" style={{ maxWidth: 180 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved / Active</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          className="input"
          style={{ flex: 1, minWidth: 200 }}
          placeholder="Search Bady name, phone, Magic ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={loadBadys}>
          <Search size={15} /> Search
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Bady Name</th>
              <th>Phone</th>
              <th>Country</th>
              <th>Agencies</th>
              <th>Docs</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 28 }}>Loading...</td></tr>
            ) : badys.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                  No Badys yet. Add one manually or share your Bady hiring link!
                </td>
              </tr>
            ) : (
              badys.map((b, idx) => (
                <tr key={b.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div className="avatar-chip">
                      <span className="avatar-dot">{(b.fullName || 'B').slice(0, 1).toUpperCase()}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{b.fullName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{b.email || b.username}</div>
                      </div>
                    </div>
                  </td>
                  <td>{b.phone || '-'}</td>
                  <td>{b.country || '-'}</td>
                  <td><span className="badge badge-indigo">{b.agencyCount || 0} Agencies</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {b.docFront && (
                        <a href={resolveMediaUrl(b.docFront)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Front</a>
                      )}
                      {b.docBack && (
                        <a href={resolveMediaUrl(b.docBack)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Back</a>
                      )}
                      {!b.docFront && !b.docBack && <span style={{ color: 'var(--text-secondary)' }}>-</span>}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        b.status === 'active' ? 'badge-green' : b.status === 'pending' ? 'badge-amber' : 'badge-red'
                      }`}
                    >
                      {b.status === 'active' ? 'Approved' : b.status}
                    </span>
                  </td>
                  <td>
                    {b.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleProcess(b.id, 'approved')}>
                          <Check size={13} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleProcess(b.id, 'rejected')}>
                          <X size={13} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                        {b.reviewedBy ? `By ${b.reviewedBy}` : 'Done'}
                      </span>
                    )}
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
