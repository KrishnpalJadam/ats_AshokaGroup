import { AlertCircle, Check, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { MOCK_INVITATION, getWorkspaceById } from '../../mock';
import { evaluatePasswordStrength, validateRequired } from '../../utils';

export function AcceptInvitationPage() {
  const { acceptInvitation } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(MOCK_INVITATION.fullName);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const strength = evaluatePasswordStrength(password);
  const passwordsMatch = Boolean(password) && password === confirmPassword;

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const nameError = validateRequired(fullName, 'Full name');
    if (nameError) {
      setError(nameError);
      return;
    }

    if (!strength.isValid) {
      setError('Please create a password meeting all requirements.');
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    const result = acceptInvitation({
      fullName,
      email: MOCK_INVITATION.email,
      role: MOCK_INVITATION.role,
      roleLabel: MOCK_INVITATION.roleLabel,
      workspaceIds: MOCK_INVITATION.workspaceIds,
    });

    if (result.success) {
      navigate(result.redirectTo, { replace: true });
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <h2 className="auth-card__title">Accept Invitation</h2>
        <p className="auth-card__subtitle">
          Complete your Ashoka Group HR profile to activate your ATS access.
        </p>
      </div>

      <div className="invite-banner">
        <div className="invite-banner__title">You were invited by {MOCK_INVITATION.invitedBy}</div>
        <div className="invite-banner__detail">
          Assigned Role: <strong>{MOCK_INVITATION.roleLabel}</strong>
        </div>
        <div className="invite-banner__badges">
          {MOCK_INVITATION.workspaceIds.map((wsId) => {
            const workspace = getWorkspaceById(wsId);
            return (
              <Badge key={wsId} tone="green">
                {workspace?.name || wsId}
              </Badge>
            );
          })}
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Invited Email"
          type="email"
          value={MOCK_INVITATION.email}
          disabled
          leftIcon={<Mail size={16} />}
        />

        <Input
          label="Full Name"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Enter your full name"
          leftIcon={<User size={16} />}
        />

        <Input
          label="Create Password"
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
          placeholder="Re-enter your password"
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

        <Button type="submit" variant="primary" size="lg" fullWidth>
          Activate Account &amp; Enter ATS
        </Button>
      </form>

      <div className="auth-footer">
        Already activated?{' '}
        <Link to={ROUTES.LOGIN} className="auth-link">
          Sign In
        </Link>
      </div>
    </div>
  );
}
