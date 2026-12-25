import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { useToast } from '../../hooks/useToast';
import { apiRequest } from '../../services/api';
import { isValidEmail } from '../../utils';

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid Ashoka Group email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
        auth: false,
      });
      setResetToken(res?.resetToken || '');
      setEmailSent(Boolean(res?.emailSent));
      setSubmitted(true);
      toast.success(res?.message || 'Password reset instructions ready.');
    } catch (err) {
      const msg = err.message || 'Unable to process password reset request.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const resetHref = `${ROUTES.RESET_PASSWORD}?token=${encodeURIComponent(
      resetToken,
    )}&email=${encodeURIComponent(email.trim())}`;

    return (
      <div className="auth-card">
        <div className="auth-card__header">
          <h2 className="auth-card__title">Check your inbox</h2>
          <p className="auth-card__subtitle">
            If an account matches <strong>{email}</strong>, a password reset link has been
            prepared.
          </p>
        </div>

        <div className="auth-form">
          <div className="auth-alert auth-alert--success" role="status">
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              {emailSent
                ? `A password reset link has been emailed to ${email}. Check your inbox (and spam folder).`
                : 'Reset token generated. Use the button below to continue to the Reset Password screen.'}
            </span>
          </div>

          {resetToken && (
            <Link to={resetHref}>
              <Button variant="primary" size="lg" fullWidth>
                Proceed to Reset Password
              </Button>
            </Link>
          )}

          <Link to={ROUTES.LOGIN}>
            <Button variant="secondary" size="md" fullWidth leftIcon={<ArrowLeft size={16} />}>
              Back to Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <h2 className="auth-card__title">Forgot password?</h2>
        <p className="auth-card__subtitle">
          Enter your Ashoka Group work email and we will prepare a reset link.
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
        />

        <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
          Send Reset Link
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
