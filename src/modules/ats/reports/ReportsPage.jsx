import {
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileBadge2,
  Globe,
  MapPin,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  PageHeader,
  Select,
  StatCard,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useMasterApp } from '../../../hooks/useMasterApp';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { OFFER_STATUSES } from '../../../types';

function MetricBars({ rows, barColor = '#236B57' }) {
  const maxVal = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) {
    return (
      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        No records match the selected date or brand filter.
      </p>
    );
  }
  return (
    <div className="location-bars">
      {rows.map((row) => {
        const pct = Math.round((row.value / maxVal) * 100);
        return (
          <div key={row.label}>
            <div className="location-bar-row__top">
              <span className="location-bar-row__name">{row.label}</span>
              <span className="location-bar-row__count">
                {row.value} {row.suffix || ''}
              </span>
            </div>
            <div className="location-bar-track">
              <div
                className="location-bar-fill"
                style={{ width: `${pct}%`, backgroundColor: row.color || barColor }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ReportsPage() {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const { employees } = useMasterApp();
  const { brands, interviews, offers, getEnrichedApplications } = useAtsData();

  const [datePreset, setDatePreset] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');

  const wsApplications = getEnrichedApplications(activeWorkspaceId).filter((app) => {
    if (brandFilter !== 'ALL' && app.brandId !== brandFilter) return false;
    const appliedTs = new Date(app.appliedAt).getTime();

    if (datePreset === '7D') {
      const refNow = new Date('2025-12-10T23:59:59Z').getTime();
      return appliedTs >= refNow - 7 * 86400000;
    }
    if (datePreset === '30D') {
      const refNow = new Date('2025-12-10T23:59:59Z').getTime();
      return appliedTs >= refNow - 30 * 86400000;
    }
    if (datePreset === 'CUSTOM') {
      if (fromDate && appliedTs < new Date(fromDate).getTime()) return false;
      if (toDate && appliedTs > new Date(`${toDate}T23:59:59Z`).getTime()) return false;
    }
    return true;
  });

  const appIdSet = new Set(wsApplications.map((a) => a.id));
  const wsInterviews = interviews.filter(
    (i) => i.workspaceId === activeWorkspaceId && appIdSet.has(i.applicationId),
  );
  const wsOffers = offers.filter(
    (o) => o.workspaceId === activeWorkspaceId && appIdSet.has(o.applicationId),
  );

  // 1. Total Applications & 2. Hiring Conversion
  const totalApps = wsApplications.length;
  const hiredOrSelected = wsApplications.filter((a) =>
    ['Acceptance', 'Onboarding'].includes(a.stage),
  ).length;
  const hiringConversionPct = totalApps === 0 ? 0 : Math.round((hiredOrSelected / totalApps) * 100);

  // 3. Time to Hire (days from appliedAt -> updatedAt for Offer/Acceptance/Onboarding apps)
  const progressedApps = wsApplications.filter((a) =>
    ['Offer Letter', 'Acceptance', 'Onboarding'].includes(a.stage),
  );
  const avgTimeToHireDays =
    progressedApps.length === 0
      ? 0
      : Math.max(
          1,
          Math.round(
            progressedApps.reduce((sum, app) => {
              const diff =
                (new Date(app.updatedAt).getTime() - new Date(app.appliedAt).getTime()) /
                86400000;
              return sum + Math.max(1, diff);
            }, 0) / progressedApps.length,
          ),
        );

  // 4. Interview Conversion
  const completedInterviews = wsInterviews.filter((i) => i.status === 'Completed');
  const recommendedInterviews = completedInterviews.filter((i) =>
    ['Strongly Recommended', 'Recommended'].includes(i.feedback?.recommendation),
  );
  const interviewConversionPct =
    completedInterviews.length === 0
      ? 0
      : Math.round((recommendedInterviews.length / completedInterviews.length) * 100);

  // 5. Offer Acceptance Rate
  const decidedOffers = wsOffers.filter((o) =>
    [OFFER_STATUSES.SENT, OFFER_STATUSES.ACCEPTED, OFFER_STATUSES.DECLINED].includes(o.status),
  );
  const acceptedOffers = wsOffers.filter((o) => o.status === OFFER_STATUSES.ACCEPTED);
  const offerAcceptancePct =
    decidedOffers.length === 0
      ? 0
      : Math.round((acceptedOffers.length / decidedOffers.length) * 100);

  // 6. Brand-wise Hiring
  const brandRows = brands.map((b) => ({
    label: b.name,
    value: wsApplications.filter((a) => a.brandId === b.id).length,
    suffix: 'apps',
    color: b.accentColor,
  }));

  // 7. Location-wise Hiring
  const locCounts = wsApplications.reduce((acc, app) => {
    const loc = app.job?.jobLocation || app.job?.location || 'Other';
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});
  const locationRows = Object.entries(locCounts)
    .map(([label, value]) => ({ label, value, suffix: 'apps' }))
    .sort((a, b) => b.value - a.value);

  // 8. Department-wise Hiring
  const deptCounts = wsApplications.reduce((acc, app) => {
    const dept = app.job?.department || 'General';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});
  const departmentRows = Object.entries(deptCounts)
    .map(([label, value]) => ({ label, value, suffix: 'apps', color: '#1D5CC6' }))
    .sort((a, b) => b.value - a.value);

  // 9. Recruiter-wise Hiring (real HR / Recruiter users only + Unassigned bucket)
  const HR_RECRUITER_ROLES = new Set([
    'HR_MANAGER',
    'HR_EXECUTIVE',
    'HR_HEAD',
    'INTERNAL_RECRUITER',
    'FRANCHISE_RECRUITER',
    'FRANCHISE_MANAGER',
  ]);
  const hrEmployees = employees.filter(
    (e) =>
      HR_RECRUITER_ROLES.has(String(e.role || '').toUpperCase()) &&
      (!Array.isArray(e.workspaceIds) ||
        e.workspaceIds.length === 0 ||
        e.workspaceIds.includes(activeWorkspaceId)),
  );

  const recruiterMap = hrEmployees.reduce((acc, emp) => {
    acc[emp.id] = {
      id: emp.id,
      name: emp.fullName,
      role: emp.roleLabel || 'HR Recruiter',
      total: 0,
      shortlisted: 0,
      interviews: 0,
      hired: 0,
    };
    return acc;
  }, {});

  wsApplications.forEach((app) => {
    const matchedEmp = app.assignedRecruiterId
      ? employees.find((e) => e.id === app.assignedRecruiterId)
      : null;
    const isMatchedHr =
      matchedEmp && HR_RECRUITER_ROLES.has(String(matchedEmp.role || '').toUpperCase());
    const recId = isMatchedHr ? matchedEmp.id : '__unassigned__';

    if (!recruiterMap[recId]) {
      recruiterMap[recId] = {
        id: recId,
        name: isMatchedHr ? matchedEmp.fullName : 'Unassigned Applications',
        role: isMatchedHr ? matchedEmp.roleLabel || 'HR Recruiter' : 'No HR recruiter assigned',
        total: 0,
        shortlisted: 0,
        interviews: 0,
        hired: 0,
      };
    }

    recruiterMap[recId].total += 1;
    if (app.stage === 'Shortlisted') recruiterMap[recId].shortlisted += 1;
    if (['Scheduled for Interview', 'Interviewed', 'Second Round'].includes(app.stage)) {
      recruiterMap[recId].interviews += 1;
    }
    if (['Offer Letter', 'Acceptance', 'Onboarding'].includes(app.stage)) {
      recruiterMap[recId].hired += 1;
    }
  });

  const recruiterRows = Object.values(recruiterMap).sort((a, b) => {
    if (a.id === '__unassigned__') return 1;
    if (b.id === '__unassigned__') return -1;
    return b.total - a.total;
  });

  // 10. Application Sources
  const sourceCounts = wsApplications.reduce((acc, app) => {
    const src = app.sourceWebsiteName || app.candidate?.source || 'Career Portal';
    acc[src] = (acc[src] || 0) + 1;
    return acc;
  }, {});
  const sourceRows = Object.entries(sourceCounts)
    .map(([label, value]) => ({ label, value, suffix: 'apps', color: '#6D4AFF' }))
    .sort((a, b) => b.value - a.value);

  const handleExportCsv = () => {
    const csvLines = [
      'Metric,Value',
      `Workspace,${activeWorkspace?.name || 'Ashoka Internal'}`,
      `Total Applications,${totalApps}`,
      `Hiring Conversion,${hiringConversionPct}%`,
      `Average Time to Hire,${avgTimeToHireDays} days`,
      `Interview Conversion,${interviewConversionPct}%`,
      `Offer Acceptance Rate,${offerAcceptancePct}%`,
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ashoka-ats-report-${activeWorkspaceId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle={`Recruitment funnel, conversion rates, and source analytics for ${activeWorkspace?.name}.`}
        badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
        actions={
          <Button variant="secondary" leftIcon={<Download size={15} />} onClick={handleExportCsv}>
            Export CSV
          </Button>
        }
      />

      {/* Date & Brand Filters */}
      <div className="toolbar">
        <div className="toolbar__left">
          <div className="filter-pills">
            {[
              { id: 'ALL', label: 'All Time' },
              { id: '7D', label: 'Last 7 Days' },
              { id: '30D', label: 'Last 30 Days' },
              { id: 'CUSTOM', label: 'Custom Range' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className={`filter-pill ${datePreset === p.id ? 'filter-pill--active' : ''}`}
                onClick={() => setDatePreset(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {datePreset === 'CUSTOM' && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Input
                aria-label="From date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                style={{ height: 36 }}
              />
              <Input
                aria-label="To date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                style={{ height: 36 }}
              />
            </div>
          )}

          <Select
            aria-label="Filter by brand"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            style={{ height: 36, minWidth: 165 }}
            options={[
              { value: 'ALL', label: 'All Confirmed Brands' },
              ...brands.map((b) => ({ value: b.id, label: b.name })),
            ]}
          />
        </div>
      </div>

      {/* Top 5 KPI Metrics */}
      <div className="dashboard-kpi-grid dashboard-kpi-grid--7">
        <StatCard
          label="Total Applications"
          value={String(totalApps)}
          icon={<Users size={20} />}
          tone="info"
        />
        <StatCard
          label="Hiring Conversion"
          value={`${hiringConversionPct}%`}
          icon={<TrendingUp size={20} />}
          tone="mint"
        />
        <StatCard
          label="Avg Time to Hire"
          value={`${avgTimeToHireDays}d`}
          icon={<Clock size={20} />}
          tone="purple"
        />
        <StatCard
          label="Interview Conversion"
          value={`${interviewConversionPct}%`}
          icon={<CheckCircle2 size={20} />}
          tone="warning"
        />
        <StatCard
          label="Offer Acceptance Rate"
          value={`${offerAcceptancePct}%`}
          icon={<FileBadge2 size={20} />}
          tone="mint"
        />
      </div>

      {/* Charts Grid */}
      <div className="dashboard-mid-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Card title="Brand-wise Hiring" icon={<Tag size={17} />}>
          <MetricBars rows={brandRows} />
        </Card>

        <Card title="Location-wise Hiring" icon={<MapPin size={17} />}>
          <MetricBars rows={locationRows} />
        </Card>

        <Card title="Department-wise Hiring" icon={<BarChart3 size={17} />}>
          <MetricBars rows={departmentRows} />
        </Card>

        <Card title="Application Sources" icon={<Globe size={17} />}>
          <MetricBars rows={sourceRows} />
        </Card>
      </div>

      {/* Recruiter-wise Hiring Table */}
      <Card title="Recruiter-wise Hiring Performance" icon={<Users size={17} />} noPadding>
        <DataTable
          rowKey="id"
          data={recruiterRows}
          emptyMessage="No recruiter activity in this filter."
          columns={[
            {
              key: 'name',
              label: 'Ashoka HR Recruiter',
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 700 }}>{row.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{row.role}</div>
                </div>
              ),
            },
            { key: 'total', label: 'Assigned Applications' },
            { key: 'shortlisted', label: 'Shortlisted' },
            { key: 'interviews', label: 'In Interviews' },
            {
              key: 'hired',
              label: 'Offers / Onboarding',
              render: (row) => <Badge tone="mint">{row.hired}</Badge>,
            },
          ]}
        />
      </Card>
    </div>
  );
}
