import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, resolveMediaUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const AgenciesPage: React.FC<{ mode: 'add' | 'view' }> = ({ mode }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bdList, setBdList] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    bdId: '',
    agencyName: '',
    agencyHolderName: '',
    magicId: '',
    country: 'India',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [docFront, setDocFront] = useState<File | null>(null);
  const [docBack, setDocBack] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string>('');
  const [backPreview, setBackPreview] = useState<string>('');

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
    } else if (user?.role === 'super_admin' || user?.role === 'country_manager') {
      api.get('/members', { params: { role: 'bd' } }).then((res) => setBdList(res.data.data || [])).catch(() => {});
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
      toast.success('Agency added with portal access!');
      navigate('/agencies/view');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add agency');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'add') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Add Agency</h1>
            <p className="page-subtitle">Register a new agency with portal login and KYC documents</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/agencies/view')}>
            <ArrowLeft size={15} /> Back
          </button>
        </div>

        <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-heading">1. Agency &amp; Hierarchy Information</div>
          <div className="form-grid">
            {(user?.role === 'super_admin' || user?.role === 'country_manager') && (
              <div className="field-group">
                <label className="field-label">Select BD</label>
                <select className="select" value={form.bdId} onChange={(e) => setForm({ ...form, bdId: e.target.value })}>
                  <option value="">-- Self / Direct --</option>
                  {bdList.map((b) => (
                    <option key={b.id} value={b.id}>{b.fullName} ({b.username})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="field-group">
              <label className="field-label">Agency Name *</label>
              <input className="input" required value={form.agencyName} onChange={(e) => setForm({ ...form, agencyName: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Agency Holder Name *</label>
              <input className="input" required value={form.agencyHolderName} onChange={(e) => setForm({ ...form, agencyHolderName: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Magic ID *</label>
              <input className="input" required value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
            </div>
            <div className="field-group">
              <label className="field-label">Country *</label>
              <input className="input" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Email *</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Phone *</label>
              <input className="input" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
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

          <div className="section-heading">1. Agency &amp; Hierarchy Information</div>
          <div className="section-heading">2. KYC Verification Documents</div>
          <div className="form-grid">
            <label className="dropzone">
              {frontPreview ? (
                <img src={frontPreview} alt="Document Front" style={{ maxHeight: 110, borderRadius: 8, objectFit: 'cover' }} />
              ) : (
                <Upload size={22} />
              )}
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Front *</div>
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
              <div style={{ fontWeight: 600, fontSize: 13.5 }}>Document Back *</div>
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">View Agencies</h1>
          <p className="page-subtitle">Agencies under your hierarchy</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/agencies/add')}>
          + Add Agency
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Search agency name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={loadAgencies}>
          <Search size={15} /> Search
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sr</th>
              <th>Agency Name</th>
              <th>Agency Code</th>
              <th>Holder Name</th>
              <th>BD Name</th>
              <th>BDM Name</th>
              <th>Country</th>
              <th>Portal Username</th>
              <th>Docs</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={10} style={{ textAlign: 'center', padding: 24 }}>Loading...</td></tr>
            ) : agencies.length === 0 ? (
              <tr><td colSpan={10} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No agencies found</td></tr>
            ) : (
              agencies.map((a, idx) => (
                <tr key={a.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{a.name}</td>
                  <td><span className="badge badge-indigo">{a.code}</span></td>
                  <td>{a.holderName}</td>
                  <td>{a.bdName}</td>
                  <td>{a.bdmName}</td>
                  <td>{a.country || '-'}</td>
                  <td>{a.portalUsername || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {a.docPhotoFront && (
                        <a href={resolveMediaUrl(a.docPhotoFront)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          Front
                        </a>
                      )}
                      {a.docPhotoBack && (
                        <a href={resolveMediaUrl(a.docPhotoBack)} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                          Back
                        </a>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${a.status === 'active' ? 'badge-green' : 'badge-red'}`}>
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
  );
};
