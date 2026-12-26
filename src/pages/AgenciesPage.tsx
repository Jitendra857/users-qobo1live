import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Plus, Search, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AgenciesPage: React.FC<{ mode: 'add' | 'view' }> = ({ mode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [agencies, setAgencies] = useState<any[]>([]);
  const [badyList, setBadyList] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    badyId: '',
    agencyName: '',
    agencyHolderName: '',
    magicId: '',
    country: 'India',
    email: '',
    phone: '',
    commissionRate: '0.10',
    password: '',
    confirmPassword: '',
  });
  const [docFront, setDocFront] = useState<File | null>(null);
  const [docBack, setDocBack] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');

  const handleFileSelect = (side: 'front' | 'back', file: File | null) => {
    if (side === 'front') {
      setDocFront(file);
      setFrontPreview(file ? URL.createObjectURL(file) : '');
    } else {
      setDocBack(file);
      setBackPreview(file ? URL.createObjectURL(file) : '');
    }
  };

  const loadAgencies = async () => {
    setLoading(true);
    try {
      const res = await api.get('/agencies', { params: { search: search || undefined } });
      setAgencies(res.data.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to load agencies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'view') {
      loadAgencies();
    } else if (user?.role === 'official' || user?.role === 'super_admin' || user?.role === 'admin') {
      api.get('/badys', { params: { status: 'approved' } }).then((res) => setBadyList(res.data.data || [])).catch(() => {});
    }
  }, [mode]);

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

      await api.post('/agencies', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Agency added! Agency can now log in via Mobile OTP or Password.');
      navigate('/agencies/view');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add agency');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'add') {
    return (
      <div className="form-shell">
        <div className="page-header">
          <div>
            <h1 className="page-title">Add Agency</h1>
            <p className="page-subtitle">
              {user?.role === 'bd'
                ? 'Create a new Agency linked to your Bady account'
                : 'Add a new Agency directly or assign it under an approved Bady'}
            </p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/agencies/view')}>
            <ArrowLeft size={15} /> View Agencies
          </button>
        </div>

        <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="section-heading">
            <span className="section-step-dot">1</span>
            Agency Details &amp; Login Credentials
          </div>
          <div className="form-grid">
            {(user?.role === 'official' || user?.role === 'super_admin' || user?.role === 'admin') && (
              <div className="field-group">
                <label className="field-label">Assign to Bady (Optional)</label>
                <select className="select" value={form.badyId} onChange={(e) => setForm({ ...form, badyId: e.target.value })}>
                  <option value="">-- Direct under {user?.role === 'official' ? 'Official User' : 'Super Admin'} --</option>
                  {badyList.map((b) => (
                    <option key={b.id} value={b.id}>{b.fullName} ({b.phone || b.username})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="field-group">
              <label className="field-label">Agency Name *</label>
              <input className="input" required value={form.agencyName} onChange={(e) => setForm({ ...form, agencyName: e.target.value })} placeholder="e.g. Royal Star Agency" />
            </div>
            <div className="field-group">
              <label className="field-label">Agency Holder Name *</label>
              <input className="input" required value={form.agencyHolderName} onChange={(e) => setForm({ ...form, agencyHolderName: e.target.value })} placeholder="Owner full name" />
            </div>
            <div className="field-group">
              <label className="field-label">Mobile Number (for OTP Login) *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile number" />
            </div>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="agency@example.com" />
            </div>
            <div className="field-group">
              <label className="field-label">Magic ID (Optional)</label>
              <input className="input" value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Country *</label>
              <input className="input" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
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
                <img src={frontPreview} alt="Document Front" style={{ maxHeight: 110, borderRadius: 8, objectFit: 'cover' }} />
              ) : (
                <Upload size={22} />
              )}
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Front</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {docFront ? docFront.name : 'Click to select front ID image'}
              </div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('front', e.target.files?.[0] || null)} />
            </label>
            <label className="dropzone">
              {backPreview ? (
                <img src={backPreview} alt="Document Back" style={{ maxHeight: 110, borderRadius: 8, objectFit: 'cover' }} />
              ) : (
                <Upload size={22} />
              )}
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Back</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {docBack ? docBack.name : 'Click to select back ID image'}
              </div>
              <input type="file" accept="image/*" hidden onChange={(e) => handleFileSelect('back', e.target.files?.[0] || null)} />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Creating Agency...' : 'Create Agency'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const totalHostsCount = agencies.reduce((sum, a) => sum + (Number(a.hostCount) || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Agencies</h1>
          <p className="page-subtitle">Agencies linked under your hierarchy and their active hosts</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/agencies/add')}>
          <Plus size={15} /> Add Agency
        </button>
      </div>

      <div className="listing-kpi-strip">
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Total Agencies</div>
            <div className="listing-kpi-val">{agencies.length}</div>
            <div className="listing-kpi-sub">Active partner agencies</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
            <Building2 size={19} />
          </div>
        </div>
        <div className="listing-kpi-card">
          <div>
            <div className="listing-kpi-label">Hosts Under Agencies</div>
            <div className="listing-kpi-val" style={{ color: '#16a34a' }}>{totalHostsCount}</div>
            <div className="listing-kpi-sub">Linked talent roster</div>
          </div>
          <div className="pastel-icon-pill" style={{ background: '#dcfce7', color: '#15803d' }}>
            <Building2 size={19} />
          </div>
        </div>
      </div>

      <div className="data-surface">
        <div className="data-toolbar">
          <div style={{ fontWeight: 700, fontSize: 14 }}>Agency Directory</div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAgencies();
            }}
            style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxWidth: 420 }}
          >
            <div className="search-input-wrap">
              <Search size={15} className="search-input-icon" />
              <input
                className="input"
                placeholder="Search agency name or code..."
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
                <th>Agency Name</th>
                <th>Code</th>
                <th>Holder</th>
                <th>Phone</th>
                <th>Country</th>
                <th>Hosts</th>
                <th>Docs</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 36, color: 'var(--text-secondary)' }}>
                    Loading agencies...
                  </td>
                </tr>
              ) : agencies.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: 0 }}>
                    <div className="empty-state">
                      <div className="empty-icon-ring">
                        <Building2 size={24} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>No agencies found</div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Create your first agency to start adding hosts.
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/agencies/add')}>
                        <Plus size={14} /> Add Agency
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                agencies.map((a, idx) => (
                  <tr key={a.id}>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{idx + 1}</td>
                    <td>
                      <div className="avatar-chip">
                        <span className="avatar-dot">{(a.name || 'A').slice(0, 1).toUpperCase()}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>{a.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                            {a.badyName && a.badyName !== '-' ? `Bady: ${a.badyName}` : `SA: ${a.superAdminName}`}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="id-chip">{a.code}</span></td>
                    <td>{a.holderName}</td>
                    <td><span className="id-chip">{a.phone}</span></td>
                    <td>{a.country || '-'}</td>
                    <td><span className="badge badge-indigo">{a.hostCount || 0} Hosts</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {a.docPhotoFront && (
                          <a href={resolveMediaUrl(a.docPhotoFront)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Front</a>
                        )}
                        {a.docPhotoBack && (
                          <a href={resolveMediaUrl(a.docPhotoBack)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Back</a>
                        )}
                        {!a.docPhotoFront && !a.docPhotoBack && <span style={{ color: 'var(--text-secondary)' }}>—</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${a.status === 'active' || a.status === 'approved' ? 'badge-green' : 'badge-red'}`}>
                        {a.status}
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
  );
};
