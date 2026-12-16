import { useSearchParams } from 'react-router-dom';
import { Badge, PageHeader } from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { ResumeLibraryPage } from '../resume-library/ResumeLibraryPage';
import { HrScreeningPage } from '../screening/HrScreeningPage';
import { CandidatesPage } from './CandidatesPage';

const VALID_TABS = new Set(['all', 'resumes', 'screening']);

export function CandidatesHubPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const { candidates, getEnrichedApplications } = useAtsData();
  const [searchParams, setSearchParams] = useSearchParams();

  const appParam = searchParams.get('app');
  const rawTab = searchParams.get('tab');
  const activeTab = VALID_TABS.has(rawTab) ? rawTab : appParam ? 'screening' : 'all';

  const wsCandidates = candidates.filter((c) => c.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId);

  const setTab = (nextTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    if (nextTab !== 'screening') {
      next.delete('app');
    }
    setSearchParams(next);
  };

  return (
    <div>
      <PageHeader
        title="Candidates"
        subtitle={`Unified candidate database, uploaded resumes, and AI screening recommendations for ${activeWorkspace?.name || 'Ashoka Internal'}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
      />

      <div className="tab-bar" role="tablist" aria-label="Candidates Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'all'}
          className={`tab-btn ${activeTab === 'all' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('all')}
        >
          All Candidates ({wsCandidates.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'resumes'}
          className={`tab-btn ${activeTab === 'resumes' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('resumes')}
        >
          Resume Library ({wsApplications.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'screening'}
          className={`tab-btn ${activeTab === 'screening' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('screening')}
        >
          AI Screening ({wsApplications.length})
        </button>
      </div>

      {activeTab === 'all' && <CandidatesPage embedded />}
      {activeTab === 'resumes' && <ResumeLibraryPage embedded />}
      {activeTab === 'screening' && <HrScreeningPage key={appParam || 'screening'} embedded />}
    </div>
  );
}
