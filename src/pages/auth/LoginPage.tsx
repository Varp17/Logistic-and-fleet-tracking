import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, Mail, Lock, Eye, EyeOff, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_CREDENTIALS } from '../../data/mockData';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('customer@demo.com');
  const [password, setPassword] = useState('demo1234');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 600));
    const ok = login(email, password);
    if (ok) {
      const user = JSON.parse(sessionStorage.getItem('lft_user') || '{}');
      const roleRoutes: Record<string, string> = {
        customer: '/customer', driver: '/driver', fleet_manager: '/fleet',
        warehouse: '/warehouse', admin: '/admin'
      };
      navigate(roleRoutes[user.role] || '/customer');
    } else {
      setError('Invalid credentials. Use one of the demo accounts below.');
    }
    setLoading(false);
  };

  const quickLogin = (email: string) => {
    setEmail(email);
    setPassword('demo1234');
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-gradient" />

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: `${[120, 80, 200, 60, 150, 90][i]}px`,
          height: `${[120, 80, 200, 60, 150, 90][i]}px`,
          borderRadius: '50%',
          background: `rgba(99,102,241,${[0.04, 0.03, 0.02, 0.05, 0.03, 0.04][i]})`,
          top: `${[10, 70, 30, 80, 15, 55][i]}%`,
          left: `${[5, 85, 20, 10, 75, 50][i]}%`,
          animation: `pulse ${[4, 6, 8, 5, 7, 4.5][i]}s infinite`,
          pointerEvents: 'none'
        }} />
      ))}

      <div className="auth-card">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, background: 'var(--gradient-primary)', borderRadius: 16, marginBottom: 16, boxShadow: 'var(--shadow-glow)' }}>
            <Truck size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 6 }}>FleetTrack Pro</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Enterprise Logistics & Fleet Management</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin}>
          {error && (
            <div className="alert alert-danger" style={{ marginBottom: 16 }}>
              <Lock size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: 38 }}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type={showPass ? 'text' : 'password'}
                className="form-input"
                style={{ paddingLeft: 38, paddingRight: 38 }}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', height: 46 }} disabled={loading}>
            {loading ? <span className="animate-spin" style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} /> : <>Sign In <ArrowRight size={18} /></>}
          </button>
        </form>

        {/* Quick Access */}
        <div style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Zap size={12} /> Quick Demo Access
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {DEMO_CREDENTIALS.map(cred => (
              <button
                key={cred.role}
                onClick={() => quickLogin(cred.email)}
                className="btn btn-outline btn-sm"
                style={{
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  borderColor: email === cred.email ? 'var(--brand-primary)' : undefined,
                  color: email === cred.email ? 'var(--brand-primary)' : undefined,
                  background: email === cred.email ? 'rgba(99,102,241,0.1)' : undefined,
                }}
              >
                {cred.name}
              </button>
            ))}
          </div>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-disabled)', textAlign: 'center', marginTop: 10 }}>
            Click any role, then click Sign In. Password: demo1234
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
