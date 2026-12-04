import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = typeof location.state?.from === 'string' ? location.state.from : '/';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally { setBusy(false); }
  };

  return <div className="login-page-container" style={{ position: 'relative', overflow: 'hidden' }}>
    <div className="global-visual"><div className="abstract-shape shape-1" /><div className="abstract-shape shape-2" /></div>
    <div className="login-card" style={{ zIndex: 1 }}>
      <div className="login-left-brand"><div className="brand-content-center">
        <img src="/logo.png" alt="SNS Square Logo" className="brand-logo" />
        <h1 className="brand-title">SNS Square Solution Hub</h1>
        <p className="brand-subtitle">Explore Enterprise Solutions. Experience Innovation.</p>
      </div></div>
      <div className="login-right-form"><div className="login-form-container">
        <div className="login-header"><h2>Log in</h2><p>Access the SNS Square Solution Hub.</p></div>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label htmlFor="email">Email address</label><input id="email" type="email" required autoComplete="email" placeholder="name@company.com" value={email} onChange={e => setEmail(e.target.value)} disabled={busy} /></div>
          <div className="form-group"><label htmlFor="password">Password</label><div className="input-with-icon">
            <input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
            <button type="button" className="input-action-icon" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} disabled={busy}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div></div>
          {error && <div className="error-message" role="alert">{error}</div>}
          <button type="submit" className="login-btn-primary" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
        </form>
      </div></div>
    </div>
  </div>;
}
