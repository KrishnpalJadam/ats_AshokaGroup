import { ArrowRight, Clock, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import { Badge, Button, SoftwareIcon } from '../../../components';
import { MODULE_STATUSES } from '../../../types';

export function SoftwareCard({ module, permissions, onOpen }) {
  const isActive = module.status === MODULE_STATUSES.ACTIVE;
  const hasUrl = Boolean(module.url && module.url.trim());
  const isInternal = Boolean(module.isInternalRoute);

  let statusBadge = <Badge tone="mint">Authorized</Badge>;
  if (!isActive) {
    statusBadge = <Badge tone="neutral">Inactive</Badge>;
  } else if (!hasUrl) {
    statusBadge = <Badge tone="warning">Coming Soon</Badge>;
  }

  return (
    <article className="software-card">
      <div>
        <div className="software-card__top">
          <div
            className={`software-card__icon ${isInternal ? '' : 'software-card__icon--navy'}`}
          >
            <SoftwareIcon name={module.icon} size={23} />
          </div>
          {statusBadge}
        </div>

        <h3 className="software-card__title">{module.name}</h3>
        <p className="software-card__desc">{module.description}</p>

        <div className="software-card__perms" aria-label="Assigned permissions">
          {permissions.view && <Badge tone="info">View</Badge>}
          {permissions.create && <Badge tone="mint">Create</Badge>}
          {permissions.edit && <Badge tone="purple">Edit</Badge>}
          {permissions.delete && (
            <Badge tone="navy">
              <ShieldCheck size={11} />
              <span>Delete</span>
            </Badge>
          )}
        </div>
      </div>

      <div className="software-card__footer">
        <span className="software-card__meta" title={module.url || 'URL not configured'}>
          {isInternal
            ? 'Built-in ATS Workspace'
            : hasUrl
              ? module.url
              : 'URL not configured yet'}
        </span>

        <Button
          variant={isActive && hasUrl ? 'primary' : 'secondary'}
          size="sm"
          disabled={!isActive}
          onClick={() => onOpen(module)}
          rightIcon={
            !isActive ? (
              <Lock size={13} />
            ) : !hasUrl ? (
              <Clock size={13} />
            ) : isInternal ? (
              <ArrowRight size={14} />
            ) : (
              <ExternalLink size={13} />
            )
          }
        >
          Open Software
        </Button>
      </div>
    </article>
  );
}
