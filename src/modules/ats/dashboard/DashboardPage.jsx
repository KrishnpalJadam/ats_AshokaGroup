import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileBadge2,
  FileText,
  MapPin,
  Star,
  Tag,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Card,
  DataTable,
  EmptyState,
  PageHeader,
  StatCard,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useAuth } from '../../../hooks/useAuth';
import { useWorkspace } from '../../../hooks/useWorkspace';
import {
  APPLICATION_STATUSES,
  JOB_STATUSES,
  REQUISITION_STATUSES,
} from '../../../types';
import { formatDate, formatNumber } from '../../../utils';

const STATUS_BADGE_TONES = {
  [APPLICATION_STATUSES.SHORTLISTED]: 'mint',
  [APPLICATION_STATUSES.APPLIED]: 'info',
  [APPLICATION_STATUSES.INTERVIEW]: 'warning',
  [APPLICATION_STATUSES.SELECTED]: 'green',
  [APPLICATION_STATUSES.OFFERED]: 'purple',
  [APPLICATION_STATUSES.HIRED]: 'green',
  [APPLICATION_STATUSES.SCREENING]: 'navy',
};

const DONUT_RADIUS = 52;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function BrandHiringDonut({ items, totalCount }) {
  const segments = items.reduce((acc, item) => {
    const dashLength = (item.percent / 100) * DONUT_CIRCUMFERENCE;
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    acc.push({
      ...item,
      dashLength,
      dashOffset: -prevOffset,
      nextOffset: prevOffset + dashLength,
    });
    return acc;
  }, []);

  return (
    <div className="brand-chart-wrap">
      <div className="donut-box">
        <svg viewBox="0 0 140 140" width="148" height="148" aria-label="Brand-wise hiring share">
          <circle
            cx="70"
            cy="70"
            r={DONUT_RADIUS}
            fill="none"
            stroke="#EEF3F0"
            strokeWidth="18"
          />
          {segments.map((segment) => (
            <circle
              key={segment.id}
              cx="70"
              cy="70"
              r={DONUT_RADIUS}
              fill="none"
              stroke={segment.color}
              strokeWidth="18"
              strokeDasharray={`${segment.dashLength} ${DONUT_CIRCUMFERENCE - segment.dashLength}`}
              strokeDashoffset={segment.dashOffset}
              transform="rotate(-90 70 70)"
            />
          ))}
        </svg>
        <div className="donut-center">
          <span className="donut-center__value">{formatNumber(totalCount)}</span>
          <span className="donut-center__label">Applications</span>
        </div>
      </div>

      <div className="brand-legend">
        {items.map((item) => (
          <div key={item.id} className="brand-legend__row">
            <span className="brand-legend__name">
              <span
                className="chart-legend__dot"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span>{item.name}</span>
            </span>
            <span className="brand-legend__pct">
              {item.count} ({item.percent}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    brands,
    requisitions,
    jobs,
    candidates,
    atsActivities,
    getEnrichedApplications,
  } = useAtsData();

  // Workspace-isolated datasets
  const wsJobs = jobs.filter((job) => job.workspaceId === activeWorkspaceId);
  const wsRequisitions = requisitions.filter((req) => req.workspaceId === activeWorkspaceId);
  const wsCandidates = candidates.filter((cand) => cand.workspaceId === activeWorkspaceId);
  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const wsActivities = atsActivities
    .filter((act) => act.workspaceId === activeWorkspaceId)
    .slice(0, 5);

  const publishedJobs = wsJobs.filter((j) => j.status === JOB_STATUSES.PUBLISHED);
  const draftJobs = wsJobs.filter((j) => j.status === JOB_STATUSES.DRAFT);
  const activeVacancies = publishedJobs.reduce(
    (sum, job) => sum + Math.max(0, (job.vacancies ?? job.openings ?? 0) - (job.filledCount || 0)),
    0,
  );
  const shortlistedCount = wsApplications.filter(
    (app) => app.stage === 'Shortlisted' || app.status === APPLICATION_STATUSES.SHORTLISTED,
  ).length;
  const interviewsScheduled = wsApplications.filter((app) =>
    ['Scheduled for Interview', 'Interviewed', 'Second Round', 'Exercise / Task'].includes(
      app.stage,
    ),
  );
  const offersReleasedCount = wsApplications.filter(
    (app) => app.stage === 'Offer Letter' || app.status === APPLICATION_STATUSES.OFFERED,
  ).length;
  const selectedCount = wsApplications.filter((app) =>
    ['Acceptance', 'Onboarding'].includes(app.stage),
  ).length;

  const recentApplications = [...wsApplications]
    .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
    .slice(0, 5);

  const upcomingInterviews = interviewsScheduled.slice(0, 4);

  // Brand-wise Hiring breakdown for active workspace
  const totalBrandApps = wsApplications.length || 1;
  const brandStats = brands.map((brand) => {
    const count = wsApplications.filter((app) => app.brandId === brand.id).length;
    const percent = wsApplications.length === 0 ? 0 : Math.round((count / totalBrandApps) * 100);
    return {
      id: brand.id,
      name: brand.name,
      color: brand.accentColor,
      count,
      percent,
    };
  });

  // Location-wise Hiring breakdown for active workspace
  const locationMap = wsJobs.reduce((acc, job) => {
    const loc = job.jobLocation || job.location || 'Other';
    const current = acc[loc] || { location: loc, vacancies: 0, applications: 0 };
    current.vacancies += Number(job.vacancies ?? job.openings ?? 0);
    current.applications += wsApplications.filter((app) => app.jobId === job.id).length;
    acc[loc] = current;
    return acc;
  }, {});
  const locationRows = Object.values(locationMap).sort((a, b) => b.vacancies - a.vacancies);
  const maxLocationVacancies = Math.max(1, ...locationRows.map((row) => row.vacancies));

  // Pending HR Actions
  const pendingReqCount = wsRequisitions.filter(
    (req) => req.status === REQUISITION_STATUSES.PENDING_APPROVAL,
  ).length;
  const awaitingScreeningCount = wsApplications.filter(
    (app) => app.status === APPLICATION_STATUSES.APPLIED,
  ).length;

  const pendingHrActions = [
    {
      title: 'Requisitions Pending Approval',
      subtitle: 'Review & approve headcount requests',
      count: pendingReqCount,
      path: `${ROUTES.ATS_JOBS}?tab=requisitions`,
      tone: pendingReqCount > 0 ? 'warning' : 'mint',
    },
    {
      title: 'Draft Jobs Ready to Publish',
      subtitle: 'Select career websites & publish',
      count: draftJobs.length,
      path: `${ROUTES.ATS_JOBS}?tab=all-jobs`,
      tone: draftJobs.length > 0 ? 'info' : 'mint',
    },
    {
      title: 'New Applications Awaiting Screening',
      subtitle: 'Initial HR screening queue',
      count: awaitingScreeningCount,
      path: `${ROUTES.ATS_CANDIDATES}?tab=screening`,
      tone: awaitingScreeningCount > 0 ? 'purple' : 'mint',
    },
    {
      title: 'Scheduled Interviews',
      subtitle: 'Confirm panels & scorecards',
      count: interviewsScheduled.length,
      path: ROUTES.ATS_INTERVIEWS,
      tone: 'mint',
    },
  ];

  const applicationColumns = [
    {
      key: 'candidate',
      label: 'Candidate',
      render: (row) => (
        <div className="candidate-cell">
          <Avatar
            initials={row.candidate?.initials || 'CN'}
            size="sm"
            bgColor={row.brand?.accentColor || '#172B40'}
          />
          <div>
            <Link
              to={`/ats/candidates/${row.candidateId}`}
              className="candidate-cell__name"
              style={{ color: 'var(--color-navy)' }}
            >
              {row.candidate?.fullName || 'Candidate'}
            </Link>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{row.applicationCode}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'jobProfile',
      label: 'Job Profile',
      render: (row) => row.job?.title || 'Open Role',
    },
    {
      key: 'brand',
      label: 'Brand',
      render: (row) => (
        <Badge
          style={{
            backgroundColor: row.brand?.badgeBg || '#EEF3F0',
            color: row.brand?.badgeText || '#172B40',
          }}
        >
          {row.brand?.code || 'Ashoka'}
        </Badge>
      ),
    },
    {
      key: 'source',
      label: 'Source Website',
      render: (row) => (
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          {row.sourceWebsiteName || row.brand?.name || 'Career Portal'}
        </span>
      ),
    },
    {
      key: 'appliedAt',
      label: 'Applied On',
      render: (row) => formatDate(row.appliedAt),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={STATUS_BADGE_TONES[row.status] || 'neutral'}>{row.status}</Badge>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.firstName || 'Krishna'}!`}
        subtitle={`Live recruitment overview for ${activeWorkspace?.name || 'Ashoka Internal'} workspace.`}
        badge={<Badge tone="mint">Workspace: {activeWorkspace?.name || 'Ashoka Internal'}</Badge>}
        actions={
          <Badge tone="navy" style={{ padding: '7px 12px', fontSize: 12 }}>
            <Calendar size={13} />
            <span>Active Workspace Data</span>
          </Badge>
        }
      />

      {/* 7 Summary KPI Cards */}
      <div className="dashboard-kpi-grid dashboard-kpi-grid--7">
        <StatCard
          label="Total Jobs"
          value={formatNumber(wsJobs.length)}
          icon={<Briefcase size={20} />}
          tone="info"
        />
        <StatCard
          label="Active Vacancies"
          value={formatNumber(activeVacancies)}
          icon={<UserCheck size={20} />}
          tone="mint"
        />
        <StatCard
          label="Total Candidates"
          value={formatNumber(wsCandidates.length)}
          icon={<Users size={20} />}
          tone="purple"
        />
        <StatCard
          label="Shortlisted"
          value={formatNumber(shortlistedCount)}
          icon={<Star size={20} />}
          tone="warning"
        />
        <StatCard
          label="Interviews Scheduled"
          value={formatNumber(interviewsScheduled.length)}
          icon={<CalendarClock size={20} />}
          tone="info"
        />
        <StatCard
          label="Offers Released"
          value={formatNumber(offersReleasedCount)}
          icon={<FileBadge2 size={20} />}
          tone="purple"
        />
        <StatCard
          label="Selected Candidates"
          value={formatNumber(selectedCount)}
          icon={<Award size={20} />}
          tone="mint"
        />
      </div>

      {/* Middle 3-Card Row: Brand-wise Hiring, Location-wise Hiring, Upcoming Interviews */}
      <div className="dashboard-mid-grid">
        <Card
          title="Brand-wise Hiring"
          subtitle={`${activeWorkspace?.shortName || 'Workspace'} distribution across confirmed brands`}
          icon={<Tag size={17} />}
        >
          <BrandHiringDonut items={brandStats} totalCount={wsApplications.length} />
        </Card>

        <Card
          title="Location-wise Hiring"
          subtitle="Open vacancies & applicants by location"
          icon={<MapPin size={17} />}
        >
          {locationRows.length === 0 ? (
            <EmptyState
              title="No locations yet"
              description="Create jobs in this workspace to view location metrics."
            />
          ) : (
            <div className="location-bars">
              {locationRows.map((row) => {
                const widthPct = Math.round((row.vacancies / maxLocationVacancies) * 100);
                return (
                  <div key={row.location}>
                    <div className="location-bar-row__top">
                      <span className="location-bar-row__name">{row.location}</span>
                      <span className="location-bar-row__count">
                        {row.vacancies} vacancies &middot; {row.applications} apps
                      </span>
                    </div>
                    <div className="location-bar-track">
                      <div className="location-bar-fill" style={{ width: `${widthPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card
          title="Upcoming Interviews"
          icon={<CalendarClock size={17} />}
          headerAction={
            <Link to={ROUTES.ATS_INTERVIEWS} className="card-link">
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          {upcomingInterviews.length === 0 ? (
            <EmptyState
              title="No interviews scheduled"
              description="No active interviews in this workspace right now."
            />
          ) : (
            <div className="interview-list">
              {upcomingInterviews.map((item) => (
                <div key={item.id} className="interview-item">
                  <div className="interview-item__person">
                    <Avatar
                      initials={item.candidate?.initials || 'CN'}
                      size="md"
                      bgColor={item.brand?.accentColor || '#236B57'}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="interview-item__name">
                        {item.candidate?.fullName || 'Candidate'}
                      </div>
                      <div className="interview-item__role">{item.job?.title || 'Role'}</div>
                    </div>
                  </div>
                  <div className="interview-item__meta">
                    <div className="interview-item__time">{formatDate(item.interviewDate)}</div>
                    <Badge tone="mint">Scheduled</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Bottom 3-Card Row: Recent Applications, Recent Activities, Pending HR Actions */}
      <div className="dashboard-bottom-grid">
        <Card
          title="Recent Applications"
          icon={<FileText size={17} />}
          noPadding
          headerAction={
            <Link to={ROUTES.ATS_JOBS} className="card-link">
              <span>Manage Jobs</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          <DataTable
            columns={applicationColumns}
            data={recentApplications}
            rowKey="id"
            paginated={false}
            emptyMessage="No applications received in this workspace yet."
          />
        </Card>

        <Card title="Recent Activities" icon={<Zap size={17} />}>
          {wsActivities.length === 0 ? (
            <EmptyState
              title="No recent activity"
              description="Actions in this workspace will appear here."
            />
          ) : (
            <div className="activity-list">
              {wsActivities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <span className="activity-item__dot" aria-hidden="true" />
                  <div>
                    <div className="activity-item__title">{activity.title}</div>
                    <div className="activity-item__meta">{activity.meta}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Pending HR Actions" icon={<ClipboardCheck size={17} />}>
          <div className="pending-actions-list">
            {pendingHrActions.map((item) => (
              <Link key={item.title} to={item.path} className="pending-action-item">
                <div>
                  <div className="pending-action-item__title">{item.title}</div>
                  <div className="pending-action-item__sub">{item.subtitle}</div>
                </div>
                <Badge tone={item.tone}>{item.count}</Badge>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
