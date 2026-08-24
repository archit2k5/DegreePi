import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCollege } from '../context/CollegeContext.jsx';
import {
  X,
  LogIn,
  UserPlus,
  ShieldCheck,
  GraduationCap,
  Sparkles,
  AlertCircle,
  Loader2,
  CheckCircle,
} from 'lucide-react';

export function AuthModal({ isOpen, onClose }) {
  const { login, signup } = useAuth();
  const { colleges, currentCollege } = useCollege();

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [collegeId, setCollegeId] = useState(() => currentCollege?._id || '');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await signup({
          name,
          email,
          password,
          role,
          collegeId: collegeId || currentCollege?._id,
        });
      }
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Quick autofill demo accounts
  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
    setMode('login');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '480px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '24px 24px 16px',
            borderBottom: '1px solid var(--border-subtle)',
            position: 'relative',
          }}
        >
          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon btn-sm"
            style={{ position: 'absolute', right: '16px', top: '16px' }}
          >
            <X size={16} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: 'var(--brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <GraduationCap size={16} />
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
              EDUPI ACADEMIC HUB
            </span>
          </div>

          <h3 style={{ fontSize: '1.5rem', color: '#fff' }}>
            {mode === 'login' ? 'Sign In to Your Campus' : 'Create Student / Faculty Account'}
          </h3>

          {/* Tab Switch */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            <button
              onClick={() => { setMode('login'); setErrorMessage(null); }}
              className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, borderRadius: '8px' }}
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
            <button
              onClick={() => { setMode('signup'); setErrorMessage(null); }}
              className={`btn btn-sm ${mode === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, borderRadius: '8px' }}
            >
              <UserPlus size={15} />
              <span>Create Account</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div style={{ padding: '24px' }}>
          {/* Guest Sync Notice */}
          <div
            style={{
              padding: '10px 14px',
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              borderRadius: '8px',
              color: '#c7d2fe',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <Sparkles size={16} color="var(--brand-accent)" style={{ flexShrink: 0 }} />
            <span>
              Your guest study history and watched lecture progress will seamlessly merge into this account!
            </span>
          </div>

          {errorMessage && (
            <div
              style={{
                padding: '10px 14px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                color: '#fca5a5',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px',
              }}
            >
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {mode === 'signup' && (
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alice Chen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            {mode === 'signup' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                      Account Role
                    </label>
                    <select
                      className="input-field"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="student">Student</option>
                      <option value="instructor">Instructor (Uploads enabled)</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                      Primary College
                    </label>
                    <select
                      className="input-field"
                      value={collegeId}
                      onChange={(e) => setCollegeId(e.target.value)}
                    >
                      {colleges.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ marginTop: '8px', height: '44px', borderRadius: '10px' }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Authenticating...</span>
                </>
              ) : mode === 'login' ? (
                'Sign In'
              ) : (
                'Create Account & Merge Study Session'
              )}
            </button>
          </form>

          {/* Quick Demo Logins Section */}
          <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
              Quick Demo One-Click Sign In (Password: password123):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                onClick={() => fillDemoAccount('instructor@mit.edu')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                🎓 MIT Instructor
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@mit.edu')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                🛡️ MIT Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('instructor@stanford.edu')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                🌲 Stanford Instructor
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('alice@mit.edu')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                📖 Student
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
