import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Phone, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { setSession, user } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'otp' | 'password'>('otp');

  // Mobile OTP state
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [digits, setDigits] = useState(['', '', '', '']);
  const [resendTimer, setResendTimer] = useState(0);

  // Username/Password fallback state (no captcha)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phone.trim()) {
      toast.error('Please enter your mobile number');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/send-otp', { phone: phone.trim() });
      setOtpSent(true);
      setDigits(['', '', '', '']);
      setResendTimer(45);
      toast.success('OTP sent to your mobile number');
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length !== 4) {
      toast.error('Please enter the 4-digit OTP');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/verify-otp', { phone: phone.trim(), otp });
      setSession(res.data.data.token, res.data.data.user);
      toast.success('Logged-in Successfully');
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { username, password });
      setSession(res.data.data.token, res.data.data.user);
      toast.success('Logged-in Successfully');
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div
          className="brand-icon"
          style={{ width: 64, height: 64, fontSize: 24, margin: '0 auto 12px', borderRadius: 16 }}
        >
          Q1
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 800 }}>Qobo1live</h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
          Business Development &amp; Agency Management Portal
        </p>
      </div>

      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700 }}>Welcome back</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {mode === 'otp'
              ? 'Sign in with your registered mobile number & OTP'
              : 'Sign in with your username & password'}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginBottom: 16,
            padding: 4,
            borderRadius: 12,
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
          }}
        >
          <button
            type="button"
            className={`btn btn-sm ${mode === 'otp' ? 'btn-primary' : ''}`}
            style={mode !== 'otp' ? { background: 'transparent', border: 'none' } : undefined}
            onClick={() => setMode('otp')}
          >
            <Phone size={14} /> Mobile OTP
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'password' ? 'btn-primary' : ''}`}
            style={mode !== 'password' ? { background: 'transparent', border: 'none' } : undefined}
            onClick={() => setMode('password')}
          >
            <KeyRound size={14} /> Password
          </button>
        </div>

        {mode === 'otp' ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-group">
                <label className="field-label">Registered Mobile Number</label>
                <input
                  className="input"
                  type="tel"
                  placeholder="Enter mobile number (e.g. 9876543210)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ height: 44 }}>
                {submitting ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>
                Enter the 4-digit OTP sent to <strong>{phone}</strong>
              </div>

              <div className="captcha-boxes">
                {digits.map((d, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    className="captcha-digit"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  />
                ))}
              </div>

              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ height: 44 }}>
                {submitting ? 'Verifying...' : 'Verify & Login'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setDigits(['', '', '', '']);
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}
                >
                  Change Number
                </button>
                <button
                  type="button"
                  disabled={resendTimer > 0 || submitting}
                  onClick={() => handleSendOtp()}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: resendTimer > 0 ? 'var(--text-secondary)' : 'var(--accent)',
                    cursor: resendTimer > 0 ? 'default' : 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handlePasswordLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field-group">
              <label className="field-label">Username / Email</label>
              <input
                className="input"
                placeholder="Enter your username or email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 4, height: 44 }}>
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        )}

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
          <Link
            to="/hiring"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--accent)',
              textDecoration: 'none',
            }}
          >
            <Sparkles size={15} /> Apply for Host / Agency / BD Hiring
          </Link>
        </div>
      </div>
    </div>
  );
};
