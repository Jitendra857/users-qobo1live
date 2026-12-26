import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AlertCircle, ArrowLeft, CheckCircle2, ShieldCheck, Upload, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, BACKEND_URL } from '../services/api';

const InviteSuperAdminByRefForm: React.FC<{ refId: string }> = ({ refId }) => {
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
    api
      .get('/super-admin/public-ref', { params: { ref: refId } })
      .then((res) => setSponsor(res.data.data))
      .catch((err) => setLinkError(err.response?.data?.message || 'Invalid or expired Super Admin hiring link'));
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

      await api.post('/super-admin/apply', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSubmitted(true);
      toast.success('Application submitted! Pending Official User approval.');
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
              <div style={{ fontWeight: 800, fontSize: 16.5 }}>Qobo1live — Super Admin Registration</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                Join under Official User to manage Badys &amp; Agencies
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
              Invited by Official User: <strong style={{ color: 'var(--accent)' }}>{sponsor.name}</strong> ({sponsor.country})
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
              Your Super Admin request has been sent to <strong>{sponsor?.name}</strong> for approval.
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
                <input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Badys / agency network" />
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
              <UserPlus size={16} /> {submitting ? 'Submitting...' : 'Submit Super Admin Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const countryStateData: Record<string, string[]> = {
  India: ['Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Uttar Pradesh', 'West Bengal'],
  'United States': ['California', 'Texas', 'New York', 'Florida', 'Illinois', 'Pennsylvania', 'Ohio', 'Georgia', 'North Carolina', 'Michigan'],
  Pakistan: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Azad Kashmir'],
  Bangladesh: ['Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Barisal', 'Sylhet', 'Rangpur', 'Mymensingh'],
  'Saudi Arabia': ['Riyadh', 'Makkah', 'Madinah', 'Eastern Province', 'Asir', 'Tabuk', 'Hail', 'Jazan'],
  'United Arab Emirates': ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'],
  'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  Canada: ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba', 'Nova Scotia', 'Saskatchewan'],
  Nepal: ['Province No. 1', 'Madhesh Province', 'Bagmati Province', 'Gandaki Province', 'Lumbini Province', 'Karnali Province', 'Sudurpashchim Province'],
};

const countryCodes = [
  { code: '+91', country: 'India' },
  { code: '+1', country: 'USA/Canada' },
  { code: '+92', country: 'Pakistan' },
  { code: '+880', country: 'Bangladesh' },
  { code: '+966', country: 'Saudi Arabia' },
  { code: '+971', country: 'UAE' },
  { code: '+44', country: 'UK' },
  { code: '+977', country: 'Nepal' },
  { code: '+62', country: 'Indonesia' },
  { code: '+63', country: 'Philippines' },
  { code: '+20', country: 'Egypt' },
  { code: '+234', country: 'Nigeria' },
];

export const PublicSuperAdminApplyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const refParam = (searchParams.get('ref') || '').trim();
  const emailOrIdParam = (searchParams.get('email') || '').trim();
  const phoneParam = (searchParams.get('phone') || '').trim();

  if (refParam) {
    return <InviteSuperAdminByRefForm refId={refParam} />;
  }

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [idNumber, setIdNumber] = useState('');

  const [selectedCountry, setSelectedCountry] = useState('India');
  const [customCountry, setCustomCountry] = useState('');
  const [selectedState, setSelectedState] = useState(countryStateData.India[0]);
  const [customState, setCustomState] = useState('');

  const [birthday, setBirthday] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isPreExistingUser, setIsPreExistingUser] = useState(false);
  const [hasExistingPassword, setHasExistingPassword] = useState(false);

  const [originalPhoto, setOriginalPhoto] = useState<File | null>(null);
  const [governmentDoc, setGovernmentDoc] = useState<File | null>(null);
  const [aadharPan, setAadharPan] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [existingStatus, setExistingStatus] = useState<any>(null);

  const hasMinLength = password.length >= 8;
  const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~]/.test(password);

  const checkExistingApplicant = async (identifier: string) => {
    if (!identifier) return;
    try {
      const statusRes = await axios.get(
        `${BACKEND_URL}/api/admin/super-admin-request/status?email=${encodeURIComponent(identifier)}`
      );
      if (statusRes.data?.statusCode === 1 && statusRes.data?.data) {
        setExistingStatus(statusRes.data.data);
        return;
      }

      if (identifier.includes('@')) {
        const res = await axios.get(
          `${BACKEND_URL}/api/auth/check-email?email=${encodeURIComponent(identifier)}`
        );
        if (res.data?.statusCode === 1 && res.data?.data?.exists) {
          const u = res.data.data.user;
          toast.success('Existing profile found! Auto-filling your details.');
          if (u.name) setFullName(u.name);
          if (u.phone) setPhone(String(u.phone).replace(/\D/g, ''));
          if (u.countryCode) setCountryCode(u.countryCode);

          if (u.country) {
            if (countryStateData[u.country]) {
              setSelectedCountry(u.country);
              if (u.state) setSelectedState(u.state);
            } else {
              setSelectedCountry('Other');
              setCustomCountry(u.country);
              setCustomState(u.state || '');
            }
          }

          if (u.dob) {
            const d = new Date(u.dob);
            if (!isNaN(d.getTime())) {
              setBirthday(d.toISOString().split('T')[0]);
            }
          }

          setIsPreExistingUser(true);
          if (u.hasPassword) setHasExistingPassword(true);
        }
      }
    } catch (err) {
      console.error('Prefill check failed:', err);
    }
  };

  useEffect(() => {
    if (emailOrIdParam) {
      if (emailOrIdParam.includes('@')) {
        setEmail(emailOrIdParam);
      } else {
        const digits = emailOrIdParam.replace(/\D/g, '');
        if (digits) setPhone(digits);
      }
      checkExistingApplicant(emailOrIdParam);
    } else if (phoneParam) {
      const digits = phoneParam.replace(/\D/g, '');
      setPhone(digits || phoneParam);
      checkExistingApplicant(digits || phoneParam);
    }
  }, [emailOrIdParam, phoneParam]);

  const handleCountryChange = (c: string) => {
    setSelectedCountry(c);
    setSelectedState('');
    setCustomState('');
    if (c !== 'Other' && countryStateData[c]) {
      setSelectedState(countryStateData[c][0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Please enter your Full Name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid Email Address.');
      return;
    }
    if (!phone.trim() || !/^\d{6,15}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid digits-only Mobile Number.');
      return;
    }
    if (!idNumber.trim()) {
      setErrorMsg('Please enter your National ID Number.');
      return;
    }
    if (!birthday) {
      setErrorMsg('Please select your Date of Birth.');
      return;
    }
    if (!hasExistingPassword) {
      if (!hasMinLength || !hasSpecialChar) {
        setErrorMsg('Password must be at least 8 characters and include a special character.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Password and Confirm Password do not match.');
        return;
      }
    }
    if (!originalPhoto) {
      setErrorMsg('Please upload your Profile Photo.');
      return;
    }
    if (!governmentDoc) {
      setErrorMsg('Please upload Government ID Document (Front).');
      return;
    }
    if (!aadharPan) {
      setErrorMsg('Please upload Aadhar / PAN Card (Back).');
      return;
    }

    const finalCountry = selectedCountry === 'Other' ? customCountry.trim() : selectedCountry;
    const finalState =
      selectedCountry === 'Other'
        ? customState.trim()
        : selectedState === 'Other'
          ? customState.trim()
          : selectedState;

    if (!finalCountry) {
      setErrorMsg('Please provide your Country.');
      return;
    }

    setLoading(true);
    const fd = new FormData();
    fd.append('fullName', fullName.trim());
    fd.append('email', email.toLowerCase().trim());
    fd.append('phone', phone.trim());
    fd.append('countryCode', countryCode);
    fd.append('idNumber', idNumber.trim());
    fd.append('country', finalCountry);
    fd.append('state', finalState);
    fd.append('birthday', birthday);
    if (!hasExistingPassword) {
      fd.append('password', password);
    }
    fd.append('originalPhoto', originalPhoto);
    fd.append('governmentDocument', governmentDoc);
    fd.append('aadharPanCard', aadharPan);

    try {
      const res = await axios.post(`${BACKEND_URL}/api/admin/apply-super-admin`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.statusCode === 1) {
        const payload = res.data.data;
        if (payload?.alreadySubmitted) {
          setExistingStatus(payload);
          toast.error('Application already submitted! Showing your status.');
        } else {
          setExistingStatus({
            status: payload?.status || 'pending',
            email: email.toLowerCase().trim(),
            fullName: fullName.trim(),
            phone: phone.trim(),
            createdAt: new Date().toISOString(),
          });
          toast.success('Super Admin request submitted for approval!');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(res.data?.message || 'Submission failed.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Server error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  const states = selectedCountry !== 'Other' ? countryStateData[selectedCountry] || [] : [];

  if (existingStatus) {
    const isApproved = existingStatus.status === 'approved';
    const isRejected = existingStatus.status === 'rejected';
    const badgeClass = isApproved ? 'badge-green' : isRejected ? 'badge-red' : 'badge-amber';

    return (
      <div className="login-page" style={{ justifyContent: 'flex-start', paddingTop: 36 }}>
        <div className="login-card" style={{ maxWidth: 620 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div className="brand-badge">
              <div className="brand-icon">Q1</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16.5 }}>Qobo1live — Super Admin Application</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Application Review Status
                </div>
              </div>
            </div>
            <Link to="/login" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
              <ArrowLeft size={14} /> Portal Login
            </Link>
          </div>

          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            {isApproved ? (
              <CheckCircle2 size={54} color="#16a34a" style={{ margin: '0 auto 12px' }} />
            ) : isRejected ? (
              <AlertCircle size={54} color="#dc2626" style={{ margin: '0 auto 12px' }} />
            ) : (
              <ShieldCheck size={54} color="#4f46e5" style={{ margin: '0 auto 12px' }} />
            )}

            <div style={{ marginBottom: 14 }}>
              <span className={`badge ${badgeClass}`} style={{ fontSize: 12.5, padding: '6px 14px' }}>
                STATUS: {(existingStatus.status || 'PENDING').toUpperCase()}
              </span>
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
              {isApproved
                ? 'Application Approved!'
                : isRejected
                  ? 'Application Rejected'
                  : 'Request Sent for Admin Approval'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, marginBottom: 18 }}>
              {isApproved
                ? 'Your Super Admin account is active. You can now log in to the portal using your mobile number & OTP.'
                : isRejected
                  ? 'Your application was not approved. Please review the feedback below.'
                  : 'Your Super Admin request has been submitted. Once the Admin approves it, your account will be activated.'}
            </p>

            <div
              style={{
                textAlign: 'left',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: 12,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 13.5,
                marginBottom: 18,
              }}
            >
              {existingStatus.fullName && (
                <div><strong>Full Name:</strong> {existingStatus.fullName}</div>
              )}
              <div><strong>Email:</strong> {existingStatus.email}</div>
              {existingStatus.phone && (
                <div><strong>Mobile Number:</strong> {existingStatus.phone}</div>
              )}
              {existingStatus.createdAt && (
                <div><strong>Submitted On:</strong> {new Date(existingStatus.createdAt).toLocaleDateString()}</div>
              )}
              {existingStatus.feedback && (
                <div style={{ marginTop: 6, padding: 10, borderRadius: 8, background: 'rgba(220,38,38,0.08)', color: '#dc2626' }}>
                  <strong>Admin Feedback:</strong> {existingStatus.feedback}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                Go to Portal Login
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setExistingStatus(null);
                  setEmail('');
                }}
              >
                Check Another Application
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page" style={{ justifyContent: 'flex-start', paddingTop: 32, paddingBottom: 40 }}>
      <div className="login-card" style={{ maxWidth: 740 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
          <div className="brand-badge">
            <div className="brand-icon">Q1</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17 }}>Qobo1live — Super Admin Request Form</div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
                Submit your KYC &amp; profile details to request Super Admin access
              </div>
            </div>
          </div>
          <Link to="/login" className="btn btn-outline btn-sm" style={{ textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Portal Login
          </Link>
        </div>

        <div className="share-invite-banner" style={{ marginBottom: 18, padding: '11px 16px' }}>
          <div style={{ fontSize: 13 }}>
            <ShieldCheck size={15} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6, color: 'var(--accent)' }} />
            Requests submitted here are reviewed &amp; approved by the <strong>Admin Panel</strong>.
          </div>
          <span className="badge badge-indigo">Super Admin Onboarding</span>
        </div>

        {isPreExistingUser && (
          <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: 'rgba(22,163,74,0.1)', color: '#15803d', fontSize: 13, fontWeight: 600 }}>
            Existing account detected! Your details are pre-filled. Please upload your KYC documents and submit.
          </div>
        )}

        {errorMsg && (
          <div style={{ marginBottom: 16, padding: '11px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.09)', color: '#dc2626', fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={17} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
          {/* Profile Photo */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 4 }}>
            <label
              className="dropzone"
              style={{ width: 118, height: 118, borderRadius: '50%', padding: 0, overflow: 'hidden', justifyContent: 'center' }}
            >
              {originalPhoto ? (
                <img
                  src={URL.createObjectURL(originalPhoto)}
                  alt="Profile Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <>
                  <Upload size={22} />
                  <div style={{ fontSize: 11.5, fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>
                    Profile<br />Photo *
                  </div>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setOriginalPhoto(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="form-grid">
            <div className="field-group">
              <label className="field-label">Full Name *</label>
              <input
                className="input"
                required
                value={fullName}
                disabled={isPreExistingUser}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your legal full name"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Email Address *</label>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => email.includes('@') && checkExistingApplicant(email.trim())}
                placeholder="you@example.com"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Mobile Number *</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  className="input"
                  style={{ width: 108, flexShrink: 0 }}
                  value={countryCode}
                  disabled={isPreExistingUser}
                  onChange={(e) => setCountryCode(e.target.value)}
                >
                  {countryCodes.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.country})
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  required
                  value={phone}
                  disabled={isPreExistingUser}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">National ID Number *</label>
              <input
                className="input"
                required
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="Aadhar / PAN / National ID"
              />
            </div>

            <div className="field-group">
              <label className="field-label">Country *</label>
              <select
                className="input"
                value={selectedCountry}
                disabled={isPreExistingUser}
                onChange={(e) => handleCountryChange(e.target.value)}
              >
                {Object.keys(countryStateData).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
                <option value="Other">Other</option>
              </select>
              {selectedCountry === 'Other' && (
                <input
                  className="input"
                  style={{ marginTop: 8 }}
                  placeholder="Enter country name"
                  value={customCountry}
                  disabled={isPreExistingUser}
                  onChange={(e) => setCustomCountry(e.target.value)}
                />
              )}
            </div>

            <div className="field-group">
              <label className="field-label">State / Region *</label>
              {selectedCountry !== 'Other' ? (
                <select
                  className="input"
                  value={selectedState}
                  disabled={isPreExistingUser}
                  onChange={(e) => setSelectedState(e.target.value)}
                >
                  {states.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              ) : (
                <input
                  className="input"
                  placeholder="Enter state / region"
                  value={customState}
                  disabled={isPreExistingUser}
                  onChange={(e) => setCustomState(e.target.value)}
                />
              )}
              {selectedCountry !== 'Other' && selectedState === 'Other' && (
                <input
                  className="input"
                  style={{ marginTop: 8 }}
                  placeholder="Enter state / region"
                  value={customState}
                  disabled={isPreExistingUser}
                  onChange={(e) => setCustomState(e.target.value)}
                />
              )}
            </div>

            <div className="field-group" style={{ gridColumn: '1 / -1' }}>
              <label className="field-label">Date of Birth *</label>
              <input
                className="input"
                type="date"
                required
                value={birthday}
                disabled={isPreExistingUser}
                onChange={(e) => setBirthday(e.target.value)}
              />
            </div>

            {!hasExistingPassword && (
              <>
                <div className="field-group">
                  <label className="field-label">Create Password *</label>
                  <input
                    className="input"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars + special symbol"
                  />
                  <div style={{ fontSize: 11.5, marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ color: hasMinLength ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                      {hasMinLength ? '✓' : '✗'} Minimum 8 characters
                    </span>
                    <span style={{ color: hasSpecialChar ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                      {hasSpecialChar ? '✓' : '✗'} At least one special character (@, #, $, !)
                    </span>
                  </div>
                </div>
                <div className="field-group">
                  <label className="field-label">Confirm Password *</label>
                  <input
                    className="input"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                  />
                </div>
              </>
            )}
          </div>

          <div className="form-grid">
            <label className="dropzone">
              <Upload size={20} />
              <div style={{ fontWeight: 600, fontSize: 13 }}>Government ID Front *</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {governmentDoc ? governmentDoc.name : 'Click to upload ID front'}
              </div>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setGovernmentDoc(e.target.files?.[0] || null)}
              />
            </label>

            <label className="dropzone">
              <Upload size={20} />
              <div style={{ fontWeight: 600, fontSize: 13 }}>PAN Card / Aadhar Back *</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {aadharPan ? aadharPan.name : 'Click to upload ID back'}
              </div>
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setAadharPan(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ height: 46 }}>
            <ShieldCheck size={17} /> {loading ? 'Submitting Request...' : 'Submit Super Admin Request'}
          </button>
        </form>
      </div>
    </div>
  );
};
