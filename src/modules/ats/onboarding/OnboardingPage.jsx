import {
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileUp,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Select,
  StatCard,
} from '../../../components';
import { useAtsData } from '../../../hooks/useAtsData';
import { useToast } from '../../../hooks/useToast';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { buildDocumentPreviewUrl, uploadFileToCloud } from '../../../services/api';
import { OFFER_STATUSES, ONBOARDING_DOC_STATUSES } from '../../../types';
import { formatDate } from '../../../utils';

const DOC_STATUS_TONES = {
  [ONBOARDING_DOC_STATUSES.PENDING]: 'neutral',
  [ONBOARDING_DOC_STATUSES.SUBMITTED]: 'info',
  [ONBOARDING_DOC_STATUSES.APPROVED]: 'mint',
  [ONBOARDING_DOC_STATUSES.REJECTED]: 'danger',
};

export function OnboardingPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const {
    offers,
    onboardings,
    getEnrichedApplications,
    ensureOnboardingForApplication,
    uploadOnboardingDoc,
    updateOnboardingDocStatus,
    addOnboardingChecklistItem,
    removeOnboardingChecklistItem,
  } = useAtsData();
  const toast = useToast();

  const [newItemLabels, setNewItemLabels] = useState({});
  const [remarksDrafts, setRemarksDrafts] = useState({});
  const [startModalOpen, setStartModalOpen] = useState(false);
  const [startAppId, setStartAppId] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadingKey, setUploadingKey] = useState('');
  const [notice, setNotice] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const wsOnboardings = onboardings
    .filter((onb) => onb.workspaceId === activeWorkspaceId)
    .map((onb) => {
      const app = wsApplications.find((a) => a.id === onb.applicationId);
      const approvedCount = onb.checklist.filter(
        (item) => item.status === ONBOARDING_DOC_STATUSES.APPROVED,
      ).length;
      const pct =
        onb.checklist.length === 0
          ? 0
          : Math.round((approvedCount / onb.checklist.length) * 100);
      return {
        ...onb,
        candidate: app?.candidate || null,
        job: app?.job || null,
        brand: app?.brand || null,
        approvedCount,
        completionPct: pct,
      };
    });

  const acceptedOfferAppIds = new Set(
    offers
      .filter(
        (off) =>
          off.workspaceId === activeWorkspaceId &&
          String(off.status || '').toUpperCase() ===
            String(OFFER_STATUSES.ACCEPTED || 'ACCEPTED').toUpperCase(),
      )
      .map((off) => off.applicationId),
  );

  const eligibleForStart = wsApplications.filter(
    (app) =>
      acceptedOfferAppIds.has(app.id) &&
      !onboardings.some((o) => o.applicationId === app.id),
  );

  const totalApprovedDocs = wsOnboardings.reduce((sum, o) => sum + o.approvedCount, 0);
  const totalChecklistDocs = wsOnboardings.reduce((sum, o) => sum + o.checklist.length, 0);
  const totalPages = Math.max(1, Math.ceil(wsOnboardings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedOnboardings = wsOnboardings.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const handleUploadMockDoc = async (onboardingId, itemId, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const key = `${onboardingId}-${itemId}`;
    setUploadingKey(key);
    try {
      const cloudRes = await uploadFileToCloud(file, 'onboarding');
      uploadOnboardingDoc(onboardingId, itemId, file.name, cloudRes.url);
      const msg = `Uploaded "${file.name}" for verification.`;
      setNotice(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err.message || `Failed to upload "${file.name}". Check Cloudinary config.`;
      setNotice(msg);
      toast.error(msg);
    } finally {
      setUploadingKey('');
      event.target.value = '';
    }
  };

  const handleStartOnboarding = (event) => {
    event.preventDefault();
    if (!startAppId) return;
    if (!acceptedOfferAppIds.has(startAppId)) {
      toast.error('Onboarding can only be started after the candidate accepts their offer.');
      return;
    }
    ensureOnboardingForApplication(startAppId);
    setStartModalOpen(false);
    const msg = 'Initialized onboarding checklist for offer-accepted candidate.';
    setNotice(msg);
    toast.success(msg);
  };

  return (
    <div>
      {!embedded ? (
        <PageHeader
          title="Onboarding"
          subtitle={`Track pre-joining document checklists, verification approvals, and joining readiness for ${activeWorkspace?.name}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
          actions={
            eligibleForStart.length > 0 && (
              <Button
                variant="primary"
                leftIcon={<Plus size={16} />}
                onClick={() => {
                  setStartAppId(eligibleForStart[0]?.id || '');
                  setStartModalOpen(true);
                }}
              >
                Start Candidate Onboarding
              </Button>
            )
          }
        />
      ) : (
        eligibleForStart.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
            <Button
              variant="primary"
              leftIcon={<Plus size={16} />}
              onClick={() => {
                setStartAppId(eligibleForStart[0]?.id || '');
                setStartModalOpen(true);
              }}
            >
              Start Candidate Onboarding
            </Button>
          </div>
        )
      )}

      {notice && (
        <div className="workspace-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="workspace-notice__close"
            onClick={() => setNotice('')}
            aria-label="Dismiss notice"
          >
            &times;
          </button>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Active Onboardings"
          value={String(wsOnboardings.length)}
          icon={<Building2 size={20} />}
          tone="info"
        />
        <StatCard
          label="Checklist Items"
          value={String(totalChecklistDocs)}
          icon={<FileUp size={20} />}
          tone="purple"
        />
        <StatCard
          label="Approved Documents"
          value={String(totalApprovedDocs)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Overall Completion"
          value={`${
            totalChecklistDocs === 0
              ? 0
              : Math.round((totalApprovedDocs / totalChecklistDocs) * 100)
          }%`}
          icon={<CheckCircle2 size={20} />}
          tone="warning"
        />
      </div>

      {wsOnboardings.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Building2 size={26} />}
            title="No Onboarding Checklists Active"
            description="When an offer is marked Accepted in Offers Management, the candidate automatically moves to Onboarding."
          />
        </Card>
      ) : (
        <>
          <div className="onboarding-card-grid">
            {paginatedOnboardings.map((onb) => (
            <Card
              key={onb.id}
              title={
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <Avatar initials={onb.candidate?.initials || 'CN'} size="sm" bgColor="#172B40" />
                  <Link
                    to={`/ats/candidates/${onb.candidateId}`}
                    style={{ color: 'var(--color-navy)' }}
                  >
                    {onb.candidate?.fullName || 'Candidate'}
                  </Link>
                </span>
              }
              subtitle={`${onb.job?.title || 'Role'} (${onb.brand?.name || 'Ashoka'}) • Joining: ${formatDate(onb.joiningDate)}`}
              headerAction={
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Badge tone={onb.completionPct === 100 ? 'green' : 'mint'}>
                    {onb.approvedCount} / {onb.checklist.length} Approved ({onb.completionPct}%)
                  </Badge>
                </div>
              }
            >
              {/* Completion Bar */}
              <div className="score-meter" style={{ marginBottom: 16 }}>
                <div
                  className="score-meter__fill"
                  style={{ width: `${onb.completionPct}%`, backgroundColor: '#236B57' }}
                />
              </div>

              {/* Checklist Items */}
              <div className="checklist-table">
                {onb.checklist.map((item) => {
                  const remarkKey = `${onb.id}-${item.id}`;
                  const draftRemark =
                    remarksDrafts[remarkKey] !== undefined
                      ? remarksDrafts[remarkKey]
                      : item.remarks || '';

                  return (
                    <div key={item.id} className="checklist-item">
                      <div className="checklist-item__info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 13.5 }}>{item.label}</strong>
                          <Badge tone={DOC_STATUS_TONES[item.status] || 'neutral'}>
                            {item.status}
                          </Badge>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 3 }}>
                          {item.fileName ? `File: ${item.fileName}` : 'No document uploaded yet'}
                        </div>
                        <div style={{ marginTop: 6, display: 'flex', gap: 6, maxWidth: 420 }}>
                          <input
                            type="text"
                            className="field__input"
                            style={{ height: 30, fontSize: 12 }}
                            placeholder="HR verification remarks..."
                            value={draftRemark}
                            onChange={(e) =>
                              setRemarksDrafts((prev) => ({
                                ...prev,
                                [remarkKey]: e.target.value,
                              }))
                            }
                          />
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              updateOnboardingDocStatus(onb.id, item.id, {
                                remarks: draftRemark,
                              });
                              setNotice(`Saved remarks for ${item.label}.`);
                            }}
                          >
                            Save Note
                          </Button>
                        </div>
                      </div>

                      <div className="checklist-item__actions">
                        {item.fileUrl && (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Eye size={13} />}
                            onClick={() =>
                              setPreviewDoc({
                                label: item.label,
                                fileName: item.fileName || `${item.label}.pdf`,
                                fileUrl: item.fileUrl,
                                candidateName: onb.candidate?.fullName || 'Candidate',
                              })
                            }
                          >
                            View Doc
                          </Button>
                        )}
                        <label
                          htmlFor={`doc-upload-${onb.id}-${item.id}`}
                          className="btn btn--secondary btn--sm"
                          style={{ cursor: uploadingKey === remarkKey ? 'wait' : 'pointer' }}
                        >
                          <FileUp size={13} />
                          <span>
                            {uploadingKey === remarkKey
                              ? 'Uploading...'
                              : item.fileUrl
                                ? 'Replace Doc'
                                : 'Upload Doc'}
                          </span>
                        </label>
                        <input
                          id={`doc-upload-${onb.id}-${item.id}`}
                          type="file"
                          className="sr-only"
                          disabled={uploadingKey === remarkKey}
                          onChange={(e) => handleUploadMockDoc(onb.id, item.id, e)}
                        />

                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<CheckCircle2 size={13} />}
                          onClick={() =>
                            updateOnboardingDocStatus(onb.id, item.id, {
                              status: ONBOARDING_DOC_STATUSES.APPROVED,
                              remarks: draftRemark,
                            })
                          }
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<XCircle size={13} />}
                          onClick={() =>
                            updateOnboardingDocStatus(onb.id, item.id, {
                              status: ONBOARDING_DOC_STATUSES.REJECTED,
                              remarks: draftRemark,
                            })
                          }
                        >
                          Reject
                        </Button>
                        <button
                          type="button"
                          className="icon-action-btn icon-action-btn--danger"
                          title="Remove checklist item"
                          onClick={() => removeOnboardingChecklistItem(onb.id, item.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Checklist Item */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = newItemLabels[onb.id] || '';
                  if (!val.trim()) return;
                  addOnboardingChecklistItem(onb.id, val);
                  setNewItemLabels((prev) => ({ ...prev, [onb.id]: '' }));
                }}
                style={{ display: 'flex', gap: 8, marginTop: 14, maxWidth: 440 }}
              >
                <div style={{ flex: 1 }}>
                  <Input
                    placeholder="Add custom checklist item (e.g., Police Verification)"
                    value={newItemLabels[onb.id] || ''}
                    onChange={(e) =>
                      setNewItemLabels((prev) => ({ ...prev, [onb.id]: e.target.value }))
                    }
                  />
                </div>
                <Button type="submit" variant="secondary" leftIcon={<Plus size={14} />}>
                  Add Item
                </Button>
              </form>
            </Card>
          ))}
          </div>

          <Pagination
            totalItems={wsOnboardings.length}
            currentPage={safePage}
            pageSize={pageSize}
            pageSizeOptions={[4, 8, 12]}
            onPageChange={setPage}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
            itemLabel="candidates"
            standalone
          />
        </>
      )}

      {/* Start Onboarding Modal */}
      <Modal
        open={startModalOpen}
        onClose={() => setStartModalOpen(false)}
        title="Start Candidate Onboarding"
        subtitle="Initialize the standard 6-document onboarding checklist for an applicant."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setStartModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="start-onboarding-form" variant="primary">
              Start Onboarding
            </Button>
          </>
        }
      >
        <form id="start-onboarding-form" onSubmit={handleStartOnboarding} className="auth-form">
          <Select
            label="Select Application"
            required
            value={startAppId}
            onChange={(e) => setStartAppId(e.target.value)}
            options={eligibleForStart.map((app) => ({
              value: app.id,
              label: `${app.candidate?.fullName} — ${app.job?.title} (${app.applicationCode})`,
            }))}
          />
        </form>
      </Modal>

      {/* Onboarding Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc ? `${previewDoc.label} — ${previewDoc.candidateName}` : 'Document Preview'}
        subtitle={previewDoc?.fileName || ''}
        size="lg"
        footer={
          previewDoc && (
            <>
              <a
                href={buildDocumentPreviewUrl(previewDoc.fileUrl, previewDoc.fileName, false)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}
              >
                <Button variant="secondary" leftIcon={<ExternalLink size={14} />}>
                  Open in New Tab
                </Button>
              </a>
              <a
                href={buildDocumentPreviewUrl(previewDoc.fileUrl, previewDoc.fileName, true)}
                download={previewDoc.fileName || 'document'}
                style={{ textDecoration: 'none' }}
              >
                <Button variant="secondary" leftIcon={<Download size={14} />}>
                  Download
                </Button>
              </a>
              <Button variant="primary" onClick={() => setPreviewDoc(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {previewDoc && (() => {
          const viewUrl = buildDocumentPreviewUrl(previewDoc.fileUrl, previewDoc.fileName, false);
          const lower = `${previewDoc.fileName} ${previewDoc.fileUrl}`.toLowerCase();
          if (/\.(png|jpe?g|webp|gif)(\?|$)/i.test(lower)) {
            return (
              <div style={{ textAlign: 'center', maxHeight: '65vh', overflowY: 'auto' }}>
                <img
                  src={viewUrl}
                  alt={previewDoc.fileName}
                  style={{ maxWidth: '100%', height: 'auto', borderRadius: 8 }}
                />
              </div>
            );
          }
          const isOffice = lower.includes('.doc') || lower.includes('.docx');
          const iframeSrc = isOffice
            ? `https://docs.google.com/gview?url=${encodeURIComponent(viewUrl)}&embedded=true`
            : viewUrl;
          return (
            <iframe
              title={previewDoc.fileName || previewDoc.label}
              src={iframeSrc}
              style={{
                width: '100%',
                height: '62vh',
                minHeight: 460,
                border: '1px solid var(--border-subtle, #E2E8F0)',
                borderRadius: 10,
                backgroundColor: '#fff',
              }}
            />
          );
        })()}
      </Modal>
    </div>
  );
}
