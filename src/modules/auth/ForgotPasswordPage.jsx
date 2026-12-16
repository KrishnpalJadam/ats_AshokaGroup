import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { isValidEmail } from '../../utils';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid Ashoka Group email address.');
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    const resetHref = `${ROUTES.RESET_PASSWORD}?token=mock-reset-token&email=${encodeURIComponent(
      email.trim(),
    )}`;

    return (
      <div className="auth-card">
        <div className="auth-card__header">
          <h2 className="auth-card__title">Check your inbox</h2>
          <p className="auth-card__subtitle">
            If an account matches <strong>{email}</strong>, a mock password reset link has been
            prepared.
          </p>
        </div>

        <div className="auth-form">
          <div className="auth-alert auth-alert--success" role="status">
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Mock email dispatched. Use the button below to continue directly to the Reset Password
              screen.
            </span>
          </div>

          <Link to={resetHref}>
            <Button variant="primary" size="lg" fullWidth>
              Proceed to Reset Password (Mock)
            </Button>
          </Link>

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

        <Button type="submit" variant="primary" size="lg" fullWidth>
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
