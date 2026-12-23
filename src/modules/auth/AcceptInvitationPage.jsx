import { AlertCircle, Check, Lock, Mail, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Input } from '../../components';
import { ROUTES } from '../../config/routes';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../services/api';
import { evaluatePasswordStrength, validateRequired } from '../../utils';

const DEFAULT_INVITE = {
  token: 'invite-ashoka-2026',
  email: 'kavya.patel@ashokagroup.com',
  fullName: 'Kavya Patel',
  invitedBy: 'Rahul Sharma (Group HR Head)',
  role: 'hr_executive',
  roleLabel: 'HR Executive / Recruiter',
  workspaceIds: ['ashoka-internal', 'external-franchise'],
};

export function AcceptInvitationPage() {
  const { acceptInvitation } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get('token') || DEFAULT_INVITE.token;

  const [invitation, setInvitation] = useState(DEFAULT_INVITE);
  const [fullName, setFullName] = useState(DEFAULT_INVITE.fullName);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest(`/auth/invitations/${encodeURIComponent(inviteToken)}`, { auth: false })
      .then((res) => {
        if (!cancelled && res?.invitation) {
          setInvitation(res.invitation);
          setFullName(res.invitation.fullName || '');
        }
      })
      .catch(() => {
        // Keep default invitation fallback if token not found
      });
    return () => {
      cancelled = true;
    };
  }, [inviteToken]);

  const strength = evaluatePasswordStrength(password);
  const passwordsMatch = Boolean(password) && password === confirmPassword;

  const handleSubmit = async (event) => {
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

    setSubmitting(true);
    const result = await acceptInvitation({
      token: invitation.token,
      fullName,
      email: invitation.email,
      password,
      role: invitation.role,
      roleLabel: invitation.roleLabel,
      workspaceIds: invitation.workspaceIds,
    });
    setSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Unable to activate account.');
      return;
    }

    navigate(result.redirectTo, { replace: true });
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
        <div className="invite-banner__title">You were invited by {invitation.invitedBy}</div>
        <div className="invite-banner__detail">
          Assigned Role: <strong>{invitation.roleLabel}</strong>
        </div>
        <div className="invite-banner__badges">
          {(invitation.workspaceIds || []).map((wsId) => (
            <Badge key={wsId} tone="green">
              {wsId === 'ashoka-internal' ? 'Ashoka Internal' : 'External Franchise / Client'}
            </Badge>
          ))}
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
          value={invitation.email}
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

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
          {submitting ? 'Activating Account...' : 'Activate Account & Enter ATS'}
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
