import { useSearchParams } from 'react-router-dom';
import { Badge, PageHeader } from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { OnboardingPage } from '../onboarding/OnboardingPage';
import { OffersPage } from './OffersPage';

const VALID_TABS = new Set(['offers', 'onboarding']);

export function OffersOnboardingHubPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const { offers, onboardings } = useAtsData();
  const [searchParams, setSearchParams] = useSearchParams();

  const appParam = searchParams.get('app');
  const rawTab = searchParams.get('tab');
  const activeTab = appParam
    ? 'offers'
    : VALID_TABS.has(rawTab)
      ? rawTab
      : 'offers';

  const wsOffers = offers.filter((off) => off.workspaceId === activeWorkspaceId);
  const wsOnboardings = onboardings.filter((onb) => onb.workspaceId === activeWorkspaceId);

  const setTab = (nextTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    if (nextTab !== 'offers') {
      next.delete('app');
    }
    setSearchParams(next);
  };

  return (
    <div>
      <PageHeader
        title="Offers & Onboarding"
        subtitle={`Upload offer letters, record manual acceptance, and track pre-joining onboarding checklists in ${activeWorkspace?.name || 'Ashoka Internal'}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
      />

      <div className="tab-bar" role="tablist" aria-label="Offers & Onboarding Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'offers'}
          className={`tab-btn ${activeTab === 'offers' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('offers')}
        >
          Offers ({wsOffers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'onboarding'}
          className={`tab-btn ${activeTab === 'onboarding' ? 'tab-btn--active' : ''}`}
          onClick={() => setTab('onboarding')}
        >
          Onboarding ({wsOnboardings.length})
        </button>
      </div>

      {activeTab === 'offers' ? (
        <OffersPage key={appParam || 'offers'} embedded />
      ) : (
        <OnboardingPage embedded />
      )}
    </div>
  );
}
