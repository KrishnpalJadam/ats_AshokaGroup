import { AlertCircle, Lock, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../services/api';
import { isValidEmail } from '../../utils';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('rahul.sharma@ashokagroup.com');
  const [password, setPassword] = useState('Ashoka@123');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/auth/demo-accounts', { auth: false })
      .then((res) => {
        if (!cancelled && Array.isArray(res?.users)) {
          setDemoAccounts(res.users);
        }
      })
      .catch(() => {
        // Ignore if backend is offline or empty
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid Ashoka Group email address.');
      return;
    }

    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    const result = await login({ email, password, rememberMe });
    setSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Unable to sign in.');
      return;
    }

    const redirectFrom = location.state?.from?.pathname;
    navigate(redirectFrom || result.redirectTo, { replace: true });
  };

  const handleQuickFill = (demoUser) => {
    setEmail(demoUser.email);
    setPassword('Ashoka@123');
    setError('');
  };

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <h2 className="auth-card__title">Sign in to Ashoka ATS</h2>
        <p className="auth-card__subtitle">
          Centralized HR access for Internal &amp; Franchise recruitment workspaces.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Work Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@ashokagroup.com"
          leftIcon={<Mail size={16} />}
          autoComplete="email"
        />

        <Input
          label="Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          leftIcon={<Lock size={16} />}
          autoComplete="current-password"
        />

        <div className="auth-row">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <Link to={ROUTES.FORGOT_PASSWORD} className="auth-link">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
          {submitting ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      {demoAccounts.length > 0 && (
        <div className="auth-demo-box">
          <div className="auth-demo-box__title">Quick Demo Accounts</div>
          <div className="auth-demo-grid">
            {demoAccounts.map((demoUser) => {
              const wsLabel =
                demoUser.workspaceIds?.length > 1
                  ? 'Both Workspaces'
                  : demoUser.workspaceIds?.[0] === 'ashoka-internal'
                    ? 'Internal Only'
                    : 'Franchise Only';

              return (
                <button
                  key={demoUser.id}
                  type="button"
                  className="auth-demo-btn"
                  onClick={() => handleQuickFill(demoUser)}
                >
                  <span className="auth-demo-btn__name">{demoUser.fullName}</span>
                  <span className="auth-demo-btn__meta">
                    {demoUser.roleLabel} &middot; {wsLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
