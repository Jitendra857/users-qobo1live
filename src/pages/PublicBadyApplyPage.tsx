import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Upload, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const PublicBadyApplyPage: React.FC = () => {
  const [params] = useSearchParams();
  const refId = params.get('ref') || '';

  const [sponsor, setSponsor] = useState<{ id: string; name: string; country: string } | null>(null);
  const [linkError, setLinkError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    if (!refId) {
      setLinkError('Missing Super Admin reference link. Please ask your Super Admin for their hiring link.');
      return;
    }
    api
      .get('/bady/public-ref', { params: { ref: refId } })
      .then((res) => setSponsor(res.data.data))
      .catch((err) => setLinkError(err.response?.data?.message || 'Invalid or expired hiring link'));
  }, [refId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Password and Confirm Password do not match');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('refId', refId);
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'confirmPassword' && v) fd.append(k, v);
      });
      if (docFront) fd.append('docFront', docFront);
      if (docBack) fd.append('docBack', docBack);

      await api.post('/bady/apply', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSubmitted(true);
      toast.success('Application submitted! Pending Super Admin approval.');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page" style={{ justifyContent: 'flex-start', paddingTop: 36 }}>
      <div className="login-card" style={{ maxWidth: 660 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div className="brand-badge">
            <div className="brand-icon">Q1</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16.5 }}>Qobo1live — Bady (BD) Registration</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                Join as Business Development Partner
              </div>
            </div>
          </div>
          <Link to="/login" className="btn btn-outline btn-sm">
            <ArrowLeft size={14} /> Portal Login
          </Link>
        </div>

        {sponsor && (
          <div className="share-invite-banner" style={{ marginBottom: 18, padding: '12px 16px' }}>
            <div style={{ fontSize: 13 }}>
              Invited by Super Admin: <strong style={{ color: 'var(--accent)' }}>{sponsor.name}</strong> ({sponsor.country})
            </div>
            <span className="badge badge-indigo">Verified Invite</span>
          </div>
        )}

        {linkError ? (
          <div style={{ textAlign: 'center', padding: '24px 10px', color: '#dc2626', fontWeight: 600 }}>
            {linkError}
          </div>
        ) : submitted ? (
          <div style={{ textAlign: 'center', padding: '28px 10px' }}>
            <CheckCircle2 size={52} color="#16a34a" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>Application Submitted!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '8px 0 18px' }}>
              Your Bady request has been sent to <strong>{sponsor?.name}</strong> for approval.
              Once approved, you can log in using your mobile number ({form.phone}) &amp; OTP or your password.
            </p>
            <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Go to Portal Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-grid">
              <div className="field-group">
                <label className="field-label">Full Name *</label>
                <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your full name" />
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
                <label className="field-label">Country *</label>
                <input className="input" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
              <div className="field-group">
                <label className="field-label">Magic ID (Optional)</label>
                <input className="input" value={form.magicId} onChange={(e) => setForm({ ...form, magicId: e.target.value })} placeholder="e.g. idc1234567" />
              </div>
              <div className="field-group">
                <label className="field-label">Experience</label>
                <input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Agencies / host network" />
              </div>
              <div className="field-group">
                <label className="field-label">Create Password *</label>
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
                <div style={{ fontWeight: 600, fontSize: 13 }}>Document Front (Optional)</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docFront ? docFront.name : 'Click to select ID front'}</div>
                <input type="file" accept="image/*" hidden onChange={(e) => setDocFront(e.target.files?.[0] || null)} />
              </label>
              <label className="dropzone">
                <Upload size={20} />
                <div style={{ fontWeight: 600, fontSize: 13 }}>Document Back (Optional)</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{docBack ? docBack.name : 'Click to select ID back'}</div>
                <input type="file" accept="image/*" hidden onChange={(e) => setDocBack(e.target.files?.[0] || null)} />
              </label>
            </div>

            <button className="btn btn-primary" type="submit" disabled={submitting || !sponsor} style={{ height: 46 }}>
              <UserPlus size={16} /> {submitting ? 'Submitting...' : 'Submit Bady Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
