import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Link2,
  Plus,
  Search,
  Share2,
  Shield,
  ShieldCheck,
  Upload,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SuperAdminsPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState<'all' | 'pending' | 'active' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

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

  const shareLink = `${window.location.origin}/super-admin-apply?ref=${encodeURIComponent(user?.id || '')}`;

  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    toast.success('Super Admin hiring share link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnWhatsApp = () => {
    const msg = encodeURIComponent(
      `Join Qobo1live as a Super Admin! Fill this form to apply: ${shareLink}`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer');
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

  const load = async (query = search) => {
    setLoading(true);
    try {
      const res = await api.get('/super-admins', { params: { status: 'all', search: query.trim() || undefined } });
      setItems(res.data.data || []);
    } catch {
      toast.error('Failed to load Super Admins');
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
      toast.error('Passwords do not match');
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

      await api.post('/super-admins', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Super Admin added & auto-approved! They can log in via Mobile OTP or Email/Password.');
      setForm({ fullName: '', phone: '', email: '', country: 'India', magicId: '', experience: '', password: '', confirmPassword: '' });
      setDocFront(null);
      setDocBack(null);
      setFrontPreview('');
      setBackPreview('');
      setShowAddForm(false);
      load('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create Super Admin');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async (id: string, nextStatus: 'approved' | 'rejected') => {
    try {
      await api.post(`/super-admins/${id}/process`, { status: nextStatus });
      toast.success(`Super Admin ${nextStatus}!`);
      load(search);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const toggleStatus = async (m: any) => {
    const nextStatus = m.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patch(`/super-admins/${m.id}/status`, { status: nextStatus });
      toast.success(`Status updated to ${nextStatus}`);
      load(search);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const activeCount = items.filter((m) => m.status === 'active').length;
  const pendingCount = items.filter((m) => m.status === 'pending').length;
  const rejectedCount = items.filter((m) => m.status === 'rejected').length;
  const filteredItems =
    status === 'all' ? items : items.filter((m) => m.status === status);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Super Admins</h1>
          <p className="page-subtitle">
            Approve share-link applications or manually add Super Admins to manage Badys, Agencies &amp; Host tracking
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm((v) => !v)}>
          <Plus size={16} /> {showAddForm ? 'Close Form' : 'Add Super Admin Manually'}
        </button>
      </div>

      {/* Shareable Super Admin Application Link */}
      <div className="share-invite-banner">
        <div className="share-invite-left">
          <div className="share-invite-icon">
            <Link2 size={20} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>Shareable Super Admin Application Link</div>
            <div style={{ fontSize: 12.2, color: 'var(--text-secondary)' }}>
              Share this link with candidates — applications land in Pending Approval below.
            </div>
            <div className="share-url-pill">{shareLink}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={copyShareLink}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <button className="btn btn-whatsapp btn-sm" onClick={shareOnWhatsApp}>
            <Share2 size={14} /> WhatsApp
          </button>
        </div>
      </div>

      {showAddForm && (
        <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-heading">
            <span className="section-step-dot">1</span>
            Add Super Admin Manually (Auto-Approved)
          </div>
          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">Full Name *</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Rahul Verma" />
            </div>
            <div className="field-group">
              <label className="field-label">Mobile Number (for OTP Login) *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile number" />
            </div>
            <div className="field-group">
              <label className="field-label">Email (Optional)</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="superadmin@example.com" />
            </div>
            <div className="field-group">
              <label className="field-label">Country</label>
              <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Magic ID (Optional)</label>
              <input className="input" value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Experience / Notes</label>
              <input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Prior agency / BD network experience" />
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

          <div className="section-heading">
            <span className="section-step-dot">2</span>
            KYC Verification Documents (Optional)
          </div>
          <div className="form-grid">
            <label className="dropzone">
              {frontPreview ? (
                <img src={frontPreview} alt="Document Front" style={{ maxHeight: 115, borderRadius: 10, objectFit: 'cover' }} />
              ) : (
                <div className="empty-icon-ring" style={{ width: 44, height: 44 }}>
                  <Upload size={20} />
                </div>
              )}
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>Document Front</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docFront ? docFront.name : 'Click to upload front ID image'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('front', e.target.files?.[0] || null)} />
            </label>
            <label className="dropzone">
              {backPreview ? (
                <img src={backPreview} alt="Document Back" style={{ maxHeight: 115, borderRadius: 10, objectFit: 'cover' }} />
              ) : (
                <div className="empty-icon-ring" style={{ width: 44, height: 44 }}>
                  <Upload size={20} />
                </div>
              )}
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>Document Back</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docBack ? docBack.name : 'Click to upload back ID image'}</div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('back', e.target.files?.[0] || null)} />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              <ShieldCheck size={16} /> {loading ? 'Adding Super Admin...' : 'Add & Auto-Approve Super Admin'}
            </button>
          </div>
        </form>
      )}

      {/* Interactive KPI Strip */}
      <div className="listing-kpi-strip">
        <div
          className={`listing-kpi-card clickable ${status === 'all' ? 'active-ring' : ''}`}
          onClick={() => setStatus('all')}
        >
          <div>
            <div className="listing-kpi-label">Total Super Admins</div>
            <div className="listing-kpi-val">{items.length}</div>
            <div className="listing-kpi-sub">All invited &amp; added</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Shield size={19} />
          </div>
        </div>

        <div
          className={`listing-kpi-card clickable ${status === 'active' ? 'active-ring' : ''}`}
          onClick={() => setStatus('active')}
        >
          <div>
            <div className="listing-kpi-label">Active Super Admins</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>{activeCount}</div>
            <div className="listing-kpi-sub">Can add Badys &amp; Agencies</div>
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
            <div className="listing-kpi-sub">Via share link</div>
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
            <div className="listing-kpi-sub">Declined requests</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#fee2e2', color: '#b91c1c' }}>
            <UserX size={19} />
          </div>
        </div>
      </div>

      {/* Unified Data Surface */}
      <div className="data-surface">
        <div className="data-toolbar">
          <div className="segmented-tabs">
            {(
              [
                { key: 'all', label: 'All', count: items.length },
                { key: 'pending', label: 'Pending', count: pendingCount },
                { key: 'active', label: 'Approved', count: activeCount },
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
              load(search);
            }}
            style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: 420 }}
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
                <th>Super Admin Name</th>
                <th>Phone</th>
                <th>Country</th>
                <th>Badys</th>
                <th>Docs</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
                    Loading Super Admins...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring">
                        <Users size={24} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        No {status === 'all' ? '' : status} Super Admins found
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 390 }}>
                        Add a Super Admin manually for instant approval, or share your invite link above.
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowAddForm(true)}>
                          <Plus size={14} /> Add Super Admin
                        </button>
                        {status !== 'all' && (
                          <button className="btn btn-outline btn-sm" onClick={() => setStatus('all')}>
                            Show All ({items.length})
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((m, idx) => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(m.fullName || 'S').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{m.fullName}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{m.email || m.username}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-chip">{m.phone || '-'}</span></td>
                    <td>{m.country || '-'}</td>
                    <td><span className="badge badge-indigo">{m.badyCount || 0} Badys</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {m.docFront && (
                          <a href={resolveMediaUrl(m.docFront)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Front</a>
                        )}
                        {m.docBack && (
                          <a href={resolveMediaUrl(m.docBack)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Back</a>
                        )}
                        {!m.docFront && !m.docBack && <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          m.status === 'active' ? 'badge-green' : m.status === 'pending' ? 'badge-amber' : 'badge-red'
                        }`}
                      >
                        {m.status === 'active' ? 'Approved' : m.status}
                      </span>
                    </td>
                    <td>
                      {m.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleProcess(m.id, 'approved')}>
                            <Check size={13} /> Approve
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleProcess(m.id, 'rejected')}>
                            <X size={13} /> Reject
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(m)}>
                            {m.status === 'active' ? 'Disable' : 'Activate'}
                          </button>
                        </div>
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
