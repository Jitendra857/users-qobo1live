import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, RefreshCw, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { setSession, user } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaImg, setCaptchaImg] = useState('');
  const [digits, setDigits] = useState(['', '', '', '']);
  const [submitting, setSubmitting] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const loadCaptcha = async () => {
    try {
      const res = await api.get('/auth/captcha');
      setCaptchaId(res.data.data.captchaId);
      setCaptchaImg(res.data.data.imageDataUrl);
      setDigits(['', '', '', '']);
    } catch {
      toast.error('Failed to load captcha');
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const captchaCode = digits.join('');
    if (captchaCode.length !== 4) {
      toast.error('Please enter the 4-digit code from the image');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        username,
        password,
        captchaId,
        captchaCode,
      });
      setSession(res.data.data.token, res.data.data.user);
      toast.success('Logged-in Successfully');
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Login failed');
      loadCaptcha();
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
          Global Business Development Management Portal
        </p>
      </div>

      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <h2 style={{ fontSize: 19, fontWeight: 700 }}>Welcome back</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Please log in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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

          <div className="field-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              {captchaImg ? (
                <img
                  src={captchaImg}
                  alt="Captcha"
                  style={{ height: 50, borderRadius: 8, border: '1px solid var(--border-color)' }}
                />
              ) : (
                <div style={{ height: 50 }} />
              )}
              <button type="button" className="icon-btn" onClick={loadCaptcha} title="Refresh captcha">
                <RefreshCw size={16} />
              </button>
            </div>

            <div style={{ textAlign: 'center', fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6 }}>
              Enter the code from the image
            </div>

            <div className="captcha-boxes">
              {digits.map((d, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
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
          </div>

          <button className="btn btn-primary" type="submit" disabled={submitting} style={{ marginTop: 6, height: 44 }}>
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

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
