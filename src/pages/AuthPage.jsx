import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Video, Mail, Lock, User, ArrowLeft, ShieldAlert } from 'lucide-react';
import Button from '../components/Button';
import Modal from '../components/Modal';

const AuthPage = ({ onNavigate }) => {
  const { login, signup } = useAuth();
  
  // Tab state: 'login' | 'signup'
  const [activeTab, setActiveTab] = useState(() => {
    return sessionStorage.getItem('connectsphere-tab') || 'login';
  });

  // Clear tab cache on mount
  useEffect(() => {
    sessionStorage.removeItem('connectsphere-tab');
  }, []);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI Flow Statuses
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [recoveryModalOpen, setRecoveryModalOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySubmitted, setRecoverySubmitted] = useState(false);

  const handleTabChange = (tabName) => {
    setActiveTab(tabName);
    setErrorMsg('');
    setEmail('');
    setPassword('');
    setFullName('');
    setConfirmPassword('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please fill in all credentials fields.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password, rememberMe);
      onNavigate('dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to authenticate user.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setErrorMsg('Please complete all form inputs.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signup(fullName, email, password);
      onNavigate('dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = (e) => {
    e.preventDefault();
    if (!recoveryEmail.includes('@')) {
      alert('Please enter a valid email.');
      return;
    }
    setRecoverySubmitted(true);
    setTimeout(() => {
      setRecoveryModalOpen(false);
      setRecoverySubmitted(false);
      setRecoveryEmail('');
      alert('Password reset link has been sent to your email.');
    }, 1500);
  };

  return (
    <div className="app-container" style={{
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem 1rem',
      background: 'radial-gradient(circle at top, #111827 0%, #0a0e1a 100%)'
    }}>
      {/* Return home link */}
      <button
        onClick={() => onNavigate('landing')}
        style={{
          position: 'absolute',
          top: '1.5rem',
          left: '1.5rem',
          background: 'transparent',
          border: 'none',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          fontSize: '0.9rem',
          fontWeight: 500,
          transition: 'color var(--transition-fast)'
        }}
        onMouseOver={(e) => e.target.style.color = 'var(--text-primary)'}
        onMouseOut={(e) => e.target.style.color = 'var(--text-secondary)'}
      >
        <ArrowLeft size={16} /> Back to Homepage
      </button>

      {/* Main card */}
      <div className="glass-panel" style={{
        maxWidth: '440px',
        width: '100%',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem 2rem',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border-color)',
        textAlign: 'center'
      }}>
        {/* Brand header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            color: '#fff'
          }}>
            <Video size={24} />
          </div>
          <span style={{
            fontWeight: 800,
            fontSize: '1.5rem',
            fontFamily: 'var(--font-heading)',
            color: 'var(--text-primary)'
          }}>ConnectSphere</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {activeTab === 'login' ? 'Sign in to access your dashboard' : 'Create an account to host meetings'}
          </span>
        </div>

        {/* Tab Headers */}
        <div style={{
          display: 'flex',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.25rem',
          marginBottom: '1.5rem',
          border: '1px solid var(--border-color)'
        }}>
          <button
            onClick={() => handleTabChange('login')}
            style={{
              flex: 1,
              padding: '0.5rem 0',
              border: 'none',
              borderRadius: 'calc(var(--radius-sm) - 2px)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              backgroundColor: activeTab === 'login' ? 'var(--bg-secondary)' : 'transparent',
              color: activeTab === 'login' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)'
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => handleTabChange('signup')}
            style={{
              flex: 1,
              padding: '0.5rem 0',
              border: 'none',
              borderRadius: 'calc(var(--radius-sm) - 2px)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
              backgroundColor: activeTab === 'signup' ? 'var(--bg-secondary)' : 'transparent',
              color: activeTab === 'signup' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              transition: 'all var(--transition-fast)'
            }}
          >
            Create Account
          </button>
        </div>

        {/* Validation Errors */}
        {errorMsg && (
          <div style={{
            backgroundColor: 'var(--danger-light)',
            border: '1px solid var(--danger)',
            color: 'var(--danger)',
            padding: '0.75rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.25rem',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textAlign: 'left'
          }}>
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth Forms */}
        {activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <button
                  type="button"
                  onClick={() => setRecoveryModalOpen(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '0.75rem',
                    color: 'var(--accent-primary)',
                    cursor: 'pointer'
                  }}
                >
                  Forgot Password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>
            </div>

            <Button type="submit" loading={loading} style={{ width: '100%', marginBottom: '1rem' }}>
              Sign In
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Kumar"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <User size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  required
                />
                <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <Button type="submit" loading={loading} style={{ width: '100%', marginBottom: '1.25rem' }}>
              Create Account
            </Button>
          </form>
        )}

        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '1rem 0',
          color: 'var(--text-muted)',
          fontSize: '0.8rem'
        }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          <span style={{ padding: '0 0.75rem' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
        </div>

        {/* Continue with Google */}
        <Button
          onClick={() => {
            setLoading(true);
            setTimeout(() => {
              setLoading(false);
              // Set mock logged in user session
              const mockUser = {
                email: 'google.demo@connectsphere.com',
                fullName: 'Google Demo User',
                avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=GoogleUser`,
              };
              sessionStorage.setItem('connectsphere-user', JSON.stringify(mockUser));
              onNavigate('dashboard');
              window.location.reload(); // Refresh triggers user mount
            }, 600);
          }}
          variant="secondary"
          style={{ width: '100%', border: '1px solid var(--border-color)' }}
        >
          <svg style={{ width: '16px', height: '16px', marginRight: '0.25rem' }} viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.9h6.69c-.29 1.5-.1.85-2.73 2.6v2.17h4.4c2.58-2.37 4.07-5.88 4.07-9.6z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-4.4-2.17c-1.22.82-2.78 1.3-4.53 1.3-3.12 0-5.76-2.11-6.71-4.96H1.85v2.24C3.83 21.84 7.64 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.29 15.26c-.25-.7-.39-1.46-.39-2.26s.14-1.56.39-2.26V8.5H1.85C1.02 10.15.5 12 .5 13s.52 2.85 1.35 4.5l3.44-2.24z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.93 1.19 15.21 0 12 0 7.64 0 3.83 2.16 1.85 5.5l3.44 2.24c.95-2.85 3.59-4.99 6.71-4.99z"
            />
          </svg>
          Continue with Google
        </Button>
      </div>

      {/* Recovery Modal */}
      <Modal
        isOpen={recoveryModalOpen}
        onClose={() => { setRecoveryModalOpen(false); setRecoverySubmitted(false); }}
        title="Reset Password"
        footerButtons={
          <>
            <Button variant="secondary" onClick={() => setRecoveryModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleRecoverySubmit}>Send Link</Button>
          </>
        }
      >
        <form onSubmit={handleRecoverySubmit}>
          <p style={{ fontSize: '0.85rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
            Enter your email address and we'll send you a recovery link to reset your password.
          </p>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              placeholder="name@example.com"
              className="form-input"
              required
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AuthPage;
