import { Clock, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Modal, SoftwareIcon } from '../../../components';
import { ROUTES } from '../../../config/routes';

export function SoftwareLauncherModal({ module, isSuperAdmin, onClose }) {
  if (!module) return null;

  return (
    <Modal
      open={Boolean(module)}
      onClose={onClose}
      title={`${module.name} — Coming Soon`}
      subtitle="Master App Central Software Launcher (Non-SSO)"
      size="sm"
      footer={
        <>
          {isSuperAdmin && (
            <Link to={ROUTES.MASTER_MODULES} onClick={onClose}>
              <Button variant="secondary" leftIcon={<Settings size={15} />}>
                Configure URL
              </Button>
            </Link>
          )}
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      <div style={{ textAlign: 'center', padding: '10px 6px' }}>
        <div
          className="software-card__icon"
          style={{ margin: '0 auto 14px', width: 58, height: 58 }}
        >
          <SoftwareIcon name={module.icon} size={28} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
          <Badge tone="warning">
            <Clock size={12} />
            <span>Coming Soon</span>
          </Badge>
          <Badge tone="navy">{module.category || 'Ashoka Software'}</Badge>
        </div>
        <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          No external launch URL is configured for <strong>{module.name}</strong> yet. Master App
          acts as a central software launcher and does not embed external tools or perform SSO.
        </p>
        {isSuperAdmin && (
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
            As Super Admin, you can configure this software&apos;s URL anytime in{' '}
            <strong>Module Management</strong>.
          </p>
        )}
      </div>
    </Modal>
  );
}
