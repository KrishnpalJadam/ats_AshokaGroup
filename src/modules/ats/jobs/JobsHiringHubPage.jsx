import { useSearchParams } from 'react-router-dom';
import { Badge, PageHeader } from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { JOB_STATUSES } from '../../../types';
import { ManpowerRequisitionsPage } from '../requisitions/ManpowerRequisitionsPage';
import { JobsManagementPage } from './JobsManagementPage';

const VALID_TABS = new Set(['requisitions', 'all-jobs', 'published', 'closed']);

export function JobsHiringHubPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const { requisitions, jobs } = useAtsData();
  const [searchParams, setSearchParams] = useSearchParams();

  const fromReq = searchParams.get('fromReq');
  const rawTab = searchParams.get('tab');
  const activeTab = fromReq
    ? 'all-jobs'
    : VALID_TABS.has(rawTab)
      ? rawTab
      : 'all-jobs';

  const wsRequisitions = requisitions.filter((req) => req.workspaceId === activeWorkspaceId);
  const wsJobs = jobs.filter((job) => job.workspaceId === activeWorkspaceId);
  const publishedCount = wsJobs.filter((job) => job.status === JOB_STATUSES.PUBLISHED).length;
  const closedCount = wsJobs.filter((job) => job.status === JOB_STATUSES.CLOSED).length;

  const setTab = (nextTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    if (nextTab !== 'all-jobs') {
      next.delete('fromReq');
    }
    setSearchParams(next);
  };

  return (
    <div>
      <PageHeader
        title="Jobs & Hiring"
        subtitle={`Manage manpower requisitions, job postings, and multi-brand publishing for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
      />

      <div className="tab-bar" role="tablist" aria-label="Jobs & Hiring Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'requisitions'}
          className={`tab-btn ${activeTab === 'requisitions' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('requisitions')}
        >
          Manpower Requisitions ({wsRequisitions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all-jobs'}
          className={`tab-btn ${activeTab === 'all-jobs' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('all-jobs')}
        >
          All Jobs ({wsJobs.length})
        </button>

      </div>

      {activeTab === 'requisitions' ? (
        <ManpowerRequisitionsPage embedded />
      ) : (
        <JobsManagementPage
          key={`${activeTab}-${fromReq || ''}`}
          embedded
          forcedStatusFilter={
            activeTab === 'published'
              ? JOB_STATUSES.PUBLISHED
              : activeTab === 'closed'
                ? JOB_STATUSES.CLOSED
                : 'ALL'
          }
        />
      )}
    </div>
  );
}
