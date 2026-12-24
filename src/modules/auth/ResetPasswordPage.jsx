import { AlertCircle, Check, CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import { apiRequest } from '../../services/api';
import { evaluatePasswordStrength } from '../../utils';

export function ResetPasswordPage() {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const targetEmail = searchParams.get('email') || '';
  const resetToken = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(password);
  const passwordsMatch = Boolean(password) && password === confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!strength.isValid) {
      setError('Please satisfy all password requirements before continuing.');
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token: resetToken, email: targetEmail, newPassword: password },
        auth: false,
      });
      setCompleted(true);
      toast.success('Password updated successfully! You can sign in now.');
    } catch (err) {
      const msg = err.message || 'Unable to reset password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div className="auth-card">
        <div className="auth-card__header">
          <h2 className="auth-card__title">Password updated</h2>
          <p className="auth-card__subtitle">
            Your password for <strong>{targetEmail || 'your account'}</strong> has been reset.
          </p>
        </div>

        <div className="auth-form">
          <div className="auth-alert auth-alert--success" role="status">
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>You can now sign in to Ashoka Group ATS using your updated password.</span>
          </div>

          <Link to={ROUTES.LOGIN}>
            <Button variant="primary" size="lg" fullWidth>
              Sign In Now
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <h2 className="auth-card__title">Reset password</h2>
        <p className="auth-card__subtitle">
          Set a new password for <strong>{targetEmail || 'your account'}</strong>.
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
          label="New Password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 8 characters"
          leftIcon={<Lock size={16} />}
        />

        <Input
          label="Confirm Password"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter new password"
          leftIcon={<Lock size={16} />}
        />

        <div className="password-rules" aria-label="Password requirements">
          <div className={`password-rule ${strength.minLength ? 'password-rule--met' : ''}`}>
            <Check size={13} />
            <span>8+ characters</span>
          </div>
          <div className={`password-rule ${strength.hasUppercase ? 'password-rule--met' : ''}`}>
            <Check size={13} />
            <span>1 uppercase letter</span>
          </div>
          <div className={`password-rule ${strength.hasNumber ? 'password-rule--met' : ''}`}>
            <Check size={13} />
            <span>1 number</span>
          </div>
          <div className={`password-rule ${passwordsMatch ? 'password-rule--met' : ''}`}>
            <Check size={13} />
            <span>Passwords match</span>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
          Update Password
        </Button>
      </form>

      <div className="auth-footer">
        <Link to={ROUTES.LOGIN} className="auth-link">
          &larr; Back to Sign In
        </Link>
      </div>
    </div>
  );
}
