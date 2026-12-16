import { ArrowLeft, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { Badge } from './Badge';
import { Button } from './Button';

export function ModulePlaceholder({
  icon: Icon,
  title,
  description,
  phaseTag = 'Upcoming Phase',
  workspaceName = '',
  backTo = ROUTES.ATS_DASHBOARD,
  backLabel = 'Back to Dashboard',
  extraAction = null,
}) {
  return (
    <div className="placeholder-panel">
      <div className="placeholder-panel__icon">
        {Icon ? <Icon size={28} /> : <Clock size={28} />}
      </div>
      <div className="placeholder-panel__badges">
        <Badge tone="mint">Coming Soon</Badge>
        <Badge tone="navy">{phaseTag}</Badge>
        {workspaceName && <Badge tone="info">Workspace: {workspaceName}</Badge>}
      </div>
      <h1 className="placeholder-panel__title">{title}</h1>
      <p className="placeholder-panel__description">{description}</p>
      <div className="placeholder-panel__meta">
        This module route and navigation shell are registered in the Phase 1 foundation. Full
        workflows, forms, and workspace-isolated records will be implemented in the scheduled
        phase.
      </div>
      <div className="placeholder-panel__actions">
        <Link to={backTo}>
          <Button variant="primary" leftIcon={<ArrowLeft size={16} />}>
            {backLabel}
          </Button>
        </Link>
        {extraAction}
      </div>
    </div>
  );
}
