import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';

export const PublicHiringPage: React.FC = () => {
  const [form, setForm] = useState({
    applicantName: '',
    magicId: '',
    targetRole: 'host',
    country: 'India',
    phone: '',
    whatsapp: '',
    email: '',
    agencyCode: '',
    experience: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/hiring/apply', form);
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page" style={{ justifyContent: 'flex-start', paddingTop: 36 }}>
      <div className="login-card" style={{ maxWidth: 600 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div className="brand-badge">
            <div className="brand-icon">Q1</div>
            <div>
              <div>Qobo1live Global Hiring</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 400 }}>
                Join as Official Host, Agency or BD
              </div>
            </div>
          </div>
          <Link to="/login" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Portal Login
          </Link>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '28px 10px' }}>
            <CheckCircle2 size={48} color="#16a34a" style={{ margin: '0 auto 10px' }} />
            <h2 style={{ fontSize: 19, fontWeight: 700 }}>Application Received!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '8px 0 18px' }}>
              Our Country Manager / BD team will review your details and contact you on WhatsApp soon.
            </p>
            <button className="btn btn-primary" onClick={() => setSubmitted(false)}>
              Submit Another Application
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-grid">
              <div className="field-group">
                <label className="field-label">Full Name *</label>
                <input
                  className="input"
                  required
                  value={form.applicantName}
                  onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                  placeholder="Enter your name"
                />
              </div>
              <div className="field-group">
                <label className="field-label">Applying For *</label>
                <select
                  className="select"
                  value={form.targetRole}
                  onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                >
                  <option value="host">Host / Broadcaster</option>
                  <option value="agency">Agency Partner</option>
                  <option value="bd">Business Development (BD)</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label">Qobo1live ID (Magic ID)</label>
                <input
                  className="input"
                  value={form.magicId}
                  onChange={(e) => setForm({ ...form, magicId: e.target.value })}
                  placeholder="e.g. idc1234567"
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
                <label className="field-label">Phone Number *</label>
                <input
                  className="input"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 ..."
                />
              </div>
              <div className="field-group">
                <label className="field-label">WhatsApp Number</label>
                <input
                  className="input"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  placeholder="+91 ..."
                />
              </div>
              <div className="field-group">
                <label className="field-label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Agency Code (Optional)</label>
                <input
                  className="input"
                  value={form.agencyCode}
                  onChange={(e) => setForm({ ...form, agencyCode: e.target.value })}
                  placeholder="e.g. 5040"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Experience / Notes</label>
              <textarea
                className="textarea"
                rows={3}
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                placeholder="Previous live app experience, agency size, etc."
              />
            </div>

            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ height: 44 }}>
              <UserPlus size={16} /> {submitting ? 'Submitting...' : 'Submit Hiring Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
