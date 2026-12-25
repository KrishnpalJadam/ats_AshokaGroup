import {
  CheckCircle2,
  Download,
  Eye,
  FileBadge2,
  FileText,
  History,
  Mail,
  Printer,
  Search,
  Send,
  Upload,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Avatar,
  Badge,
  BrandLogo,
  Button,
  Card,
  DataTable,
  Modal,
  PageHeader,
  Select,
  StatCard,
} from '../../../components';
import { ROUTES } from '../../../config/routes';
import { useAtsData } from '../../../hooks/useAtsData';
import { useWorkspace } from '../../../hooks/useWorkspace';
import { buildDocumentPreviewUrl, uploadFileToCloud } from '../../../services/api';
import { OFFER_STATUSES } from '../../../types';
import { formatDate, formatDateTime } from '../../../utils';

const OFFER_STATUS_TONES = {
  [OFFER_STATUSES.DRAFT]: 'neutral',
  [OFFER_STATUSES.GENERATED]: 'info',
  [OFFER_STATUSES.SENT]: 'warning',
  [OFFER_STATUSES.ACCEPTED]: 'mint',
  [OFFER_STATUSES.DECLINED]: 'danger',
};

function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function OffersPage({ embedded = false } = {}) {
  const { activeWorkspace, activeWorkspaceId } = useWorkspace();
  const [searchParams] = useSearchParams();
  const { offers, getEnrichedApplications, createOffer, updateOfferStatus } = useAtsData();

  const preselectedAppId = searchParams.get('app') || '';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notice, setNotice] = useState('');

  const [uploadOpen, setUploadOpen] = useState(Boolean(preselectedAppId));
  const [previewOffer, setPreviewOffer] = useState(null);
  const [historyOffer, setHistoryOffer] = useState(null);

  const wsApplications = getEnrichedApplications(activeWorkspaceId);
  const initialApp =
    wsApplications.find((a) => a.id === preselectedAppId) || wsApplications[0] || null;

  const [selectedAppId, setSelectedAppId] = useState(() => initialApp?.id || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const wsOffers = offers
    .filter((off) => off.workspaceId === activeWorkspaceId)
    .map((off) => {
      const app = wsApplications.find((a) => a.id === off.applicationId);
      return {
        ...off,
        candidate: app?.candidate || null,
        job: app?.job || null,
        brand: app?.brand || null,
      };
    });

  const filteredOffers = wsOffers
    .filter((off) => statusFilter === 'ALL' || off.status === statusFilter)
    .filter((off) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        off.offerCode.toLowerCase().includes(q) ||
        (off.candidate?.fullName || '').toLowerCase().includes(q) ||
        off.designation.toLowerCase().includes(q) ||
        (off.offerFileName || '').toLowerCase().includes(q)
      );
    });

  const sentCount = wsOffers.filter((o) => o.status === OFFER_STATUSES.SENT).length;
  const acceptedCount = wsOffers.filter((o) => o.status === OFFER_STATUSES.ACCEPTED).length;
  const declinedCount = wsOffers.filter((o) => o.status === OFFER_STATUSES.DECLINED).length;

  const openUploadModal = () => {
    setSelectedAppId(wsApplications[0]?.id || '');
    setSelectedFile(null);
    setUploadError('');
    setFileInputKey((prev) => prev + 1);
    setUploadOpen(true);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }
    setUploadError('');
    setSelectedFile({
      rawFile: file,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      type: file.type,
      url: URL.createObjectURL(file),
    });
  };

  const handleUploadOffer = async (event) => {
    event.preventDefault();
    if (!selectedAppId) {
      setUploadError('Please select a candidate.');
      return;
    }
    if (!selectedFile) {
      setUploadError('Please upload an offer letter file.');
      return;
    }

    let uploadedUrl = selectedFile.url;
    if (selectedFile.rawFile) {
      try {
        const cloudRes = await uploadFileToCloud(selectedFile.rawFile, 'offers');
        uploadedUrl = cloudRes.url;
      } catch (err) {
        setUploadError(err.message || 'Cloudinary upload failed. Check server/.env credentials.');
        return;
      }
    }

    const created = createOffer({
      applicationId: selectedAppId,
      offerFileName: selectedFile.name,
      offerFileSize: selectedFile.sizeLabel,
      offerFileType: selectedFile.type,
      offerFileUrl: uploadedUrl,
    });
    setUploadOpen(false);
    setSelectedFile(null);
    setUploadError('');
    if (created) {
      setNotice(
        `Uploaded offer letter "${selectedFile.name}" (${created.offerCode}). Ready to Mark Sent.`,
      );
    }
  };

  const handleStatusChange = (offerRow, nextStatus) => {
    updateOfferStatus(
      offerRow.id,
      nextStatus,
      nextStatus === OFFER_STATUSES.ACCEPTED
        ? 'Candidate accepted offer via email (recorded manually by HR). Moved to Onboarding.'
        : nextStatus === OFFER_STATUSES.DECLINED
          ? 'Candidate declined offer via email (recorded manually by HR).'
          : `Offer marked as ${nextStatus} by HR.`,
    );
    setNotice(
      nextStatus === OFFER_STATUSES.ACCEPTED
        ? `Offer ${offerRow.offerCode} marked Accepted. Candidate moved to Onboarding!`
        : `Offer ${offerRow.offerCode} marked as ${nextStatus}.`,
    );
  };

  const columns = [
    {
      key: 'offer',
      label: 'Offer & Candidate',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar initials={row.candidate?.initials || 'CN'} size="sm" bgColor="#172B40" />
          <div>
            <Link
              to={`/ats/candidates/${row.candidateId}`}
              style={{ fontWeight: 700, color: 'var(--color-navy)' }}
            >
              {row.candidate?.fullName || 'Candidate'}
            </Link>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {row.offerCode} &middot; {row.brand?.name || 'Ashoka Group'}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Designation & Dept',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.designation}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{row.department}</div>
        </div>
      ),
    },
    {
      key: 'offerFile',
      label: 'Offer Letter File',
      render: (row) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <FileText size={14} color="var(--color-green)" />
            <span>{row.offerFileName || 'Offer_Letter.pdf'}</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {row.salary} &middot; Uploaded {formatDate(row.updatedAt)}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge tone={OFFER_STATUS_TONES[row.status] || 'neutral'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="icon-action-btn"
            title="Preview Offer Letter"
            onClick={() => setPreviewOffer(row)}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="icon-action-btn"
            title="Offer History"
            onClick={() => setHistoryOffer(row)}
          >
            <History size={15} />
          </button>
          {(row.status === OFFER_STATUSES.DRAFT || row.status === OFFER_STATUSES.GENERATED) && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Send size={13} />}
              onClick={() => handleStatusChange(row, OFFER_STATUSES.SENT)}
            >
              Mark Sent
            </Button>
          )}
          {row.status === OFFER_STATUSES.SENT && (
            <>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<CheckCircle2 size={13} />}
                onClick={() => handleStatusChange(row, OFFER_STATUSES.ACCEPTED)}
              >
                Accepted
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<XCircle size={13} />}
                onClick={() => handleStatusChange(row, OFFER_STATUSES.DECLINED)}
              >
                Declined
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {!embedded && (
        <PageHeader
          title="Offers Management"
          subtitle={`Upload offer letters for selected candidates and track dispatch & manual email acceptance in ${activeWorkspace?.name}.`}
          badge={<Badge tone="mint">{activeWorkspace?.name}</Badge>}
          actions={
            <Button variant="primary" leftIcon={<Upload size={16} />} onClick={openUploadModal}>
              Upload Offer
            </Button>
          }
        />
      )}

      {/* Gmail / Google Workspace Future Integration Placeholder */}
      <div className="integration-placeholder">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Mail size={18} />
          <span>
            <strong>Manual Email Offer Workflow:</strong> Offer acceptance is recorded manually by
            HR after candidate email reply. Automated <strong>Gmail / Google Workspace</strong>{' '}
            dispatch &amp; tracking integration is planned for a future phase.
          </span>
        </div>
        <Badge tone="info">Gmail Integration: Coming Soon</Badge>
      </div>

      {notice && (
        <div className="workspace-notice" role="status">
          <span>{notice}</span>
          <Link to={`${ROUTES.ATS_OFFERS}?tab=onboarding`} className="auth-link">
            Open Onboarding &rarr;
          </Link>
        </div>
      )}

      <div className="dashboard-kpi-grid">
        <StatCard
          label="Total Offers"
          value={String(wsOffers.length)}
          icon={<FileBadge2 size={20} />}
          tone="info"
        />
        <StatCard
          label="Sent (Awaiting Reply)"
          value={String(sentCount)}
          icon={<Send size={20} />}
          tone="warning"
        />
        <StatCard
          label="Accepted"
          value={String(acceptedCount)}
          icon={<CheckCircle2 size={20} />}
          tone="mint"
        />
        <StatCard
          label="Declined"
          value={String(declinedCount)}
          icon={<XCircle size={20} />}
          tone="purple"
        />
      </div>

      <div className="toolbar">
        <div className="toolbar__left">
          <div className="search-box">
            <Search size={15} className="search-box__icon" />
            <input
              type="search"
              className="search-box__input"
              placeholder="Search offer code, candidate, or designation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', ...Object.values(OFFER_STATUSES)].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill ${statusFilter === st ? 'filter-pill--active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'All Offers' : st}
              </button>
            ))}
          </div>
        </div>

        {embedded && (
          <div className="toolbar__right">
            <Button variant="primary" leftIcon={<Upload size={16} />} onClick={openUploadModal}>
              Upload Offer
            </Button>
          </div>
        )}
      </div>

      <Card title="Offers Registry" icon={<FileBadge2 size={17} />} noPadding>
        <DataTable
          columns={columns}
          data={filteredOffers}
          rowKey="id"
          emptyMessage="No offers created in this workspace yet."
        />
      </Card>

      {/* Upload Offer Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Offer Letter"
        subtitle={`Workspace: ${activeWorkspace?.name}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="upload-offer-form" variant="primary">
              Upload Offer
            </Button>
          </>
        }
      >
        <form id="upload-offer-form" onSubmit={handleUploadOffer} className="auth-form">
          {uploadError && (
            <div className="auth-error" role="alert">
              <span>{uploadError}</span>
            </div>
          )}

          <Select
            label="Select Candidate"
            required
            value={selectedAppId}
            onChange={(e) => {
              setSelectedAppId(e.target.value);
              setUploadError('');
            }}
            options={wsApplications.map((app) => ({
              value: app.id,
              label: `${app.candidate?.fullName} — ${app.job?.title} (${app.applicationCode})`,
            }))}
          />

          <div className="field">
            <label htmlFor="offer-letter-file" className="field__label">
              Upload Offer Letter <span className="field__required">*</span>
            </label>
            <input
              key={fileInputKey}
              id="offer-letter-file"
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              required
              className="field__input"
              onChange={handleFileChange}
            />
            <span className="field__hint">
              Upload an offer letter created in your external tool (PDF, DOC, DOCX, PNG, or JPG).
            </span>
            {selectedFile && (
              <div
                style={{
                  marginTop: 6,
                  padding: '8px 12px',
                  borderRadius: 8,
                  backgroundColor: 'var(--color-mint)',
                  color: 'var(--color-green)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                <FileText size={15} />
                <span>
                  {selectedFile.name}
                  {selectedFile.sizeLabel ? ` (${selectedFile.sizeLabel})` : ''}
                </span>
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* Preview Offer Modal */}
      <Modal
        open={Boolean(previewOffer)}
        onClose={() => setPreviewOffer(null)}
        title={previewOffer ? `Offer Letter — ${previewOffer.offerCode}` : ''}
        subtitle={previewOffer?.offerFileName || 'Uploaded Offer Letter'}
        size="lg"
        footer={
          previewOffer && (
            <>
              {previewOffer.offerFileUrl && (
                <>
                  <a
                    href={buildDocumentPreviewUrl(
                      previewOffer.offerFileUrl,
                      previewOffer.offerFileName || 'Offer_Letter.pdf',
                      false,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'none' }}
                  >
                    <Button variant="secondary" leftIcon={<Eye size={14} />}>
                      Open in New Tab
                    </Button>
                  </a>
                  <a
                    href={buildDocumentPreviewUrl(
                      previewOffer.offerFileUrl,
                      previewOffer.offerFileName || 'Offer_Letter.pdf',
                      true,
                    )}
                    download={previewOffer.offerFileName || 'Offer_Letter.pdf'}
                    style={{ textDecoration: 'none' }}
                  >
                    <Button variant="secondary" leftIcon={<Download size={14} />}>
                      Download File
                    </Button>
                  </a>
                </>
              )}
              {!previewOffer.offerFileUrl && previewOffer.offerLetterText && (
                <Button
                  variant="secondary"
                  leftIcon={<Printer size={14} />}
                  onClick={() => window.print()}
                >
                  Print / Save Sample PDF
                </Button>
              )}
              <Button variant="primary" onClick={() => setPreviewOffer(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {previewOffer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="detail-grid">
              <div>
                <div className="detail-item__label">Candidate</div>
                <div className="detail-item__value">{previewOffer.candidate?.fullName}</div>
              </div>
              <div>
                <div className="detail-item__label">Designation &amp; Dept</div>
                <div className="detail-item__value">
                  {previewOffer.designation} ({previewOffer.department})
                </div>
              </div>
              <div>
                <div className="detail-item__label">Uploaded File</div>
                <div className="detail-item__value">
                  <Badge tone="mint">
                    <FileText size={12} />
                    <span>{previewOffer.offerFileName || 'Offer_Letter.pdf'}</span>
                  </Badge>
                </div>
              </div>
              <div>
                <div className="detail-item__label">Status</div>
                <div className="detail-item__value">
                  <Badge tone={OFFER_STATUS_TONES[previewOffer.status] || 'navy'}>
                    {previewOffer.status}
                  </Badge>
                </div>
              </div>
            </div>

            {previewOffer.offerFileUrl ? (
              previewOffer.offerFileType === 'application/pdf' ||
                (previewOffer.offerFileName || '').toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={buildDocumentPreviewUrl(
                    previewOffer.offerFileUrl,
                    previewOffer.offerFileName || 'Offer_Letter.pdf',
                    false,
                  )}
                  title={previewOffer.offerFileName || 'Offer Letter Preview'}
                  style={{
                    width: '100%',
                    height: 460,
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    background: '#fff',
                  }}
                />
              ) : previewOffer.offerFileType?.startsWith('image/') ||
                /\.(png|jpe?g|webp|gif)$/i.test(previewOffer.offerFileName || '') ? (
                <img
                  src={buildDocumentPreviewUrl(
                    previewOffer.offerFileUrl,
                    previewOffer.offerFileName || 'Offer_Letter.png',
                    false,
                  )}
                  alt={previewOffer.offerFileName || 'Offer Letter Preview'}
                  style={{
                    maxWidth: '100%',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                  }}
                />
              ) : (
                <iframe
                  src={`https://docs.google.com/gview?url=${encodeURIComponent(
                    buildDocumentPreviewUrl(
                      previewOffer.offerFileUrl,
                      previewOffer.offerFileName || 'Offer_Letter.docx',
                      false,
                    ),
                  )}&embedded=true`}
                  title={previewOffer.offerFileName || 'Offer Letter Preview'}
                  style={{
                    width: '100%',
                    height: 460,
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    background: '#fff',
                  }}
                />
              )
            ) : previewOffer.offerLetterText ? (
              <div className="offer-pdf-sheet">
                <div className="offer-pdf-sheet__header">
                  <div>
                    <img src="/images/logo.png" alt="Ashoka Group Logo" width={120} />
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
                      Ashoka Group Central HR &middot; Mumbai &amp; Pan-India Operations
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Badge tone={OFFER_STATUS_TONES[previewOffer.status] || 'navy'}>
                      {previewOffer.status}
                    </Badge>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                      Ref: {previewOffer.offerCode} &middot; {previewOffer.offerFileName}
                    </div>
                  </div>
                </div>

                <div className="offer-pdf-sheet__body">{previewOffer.offerLetterText}</div>

                <div
                  style={{
                    paddingTop: 14,
                    borderTop: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Authorized Signatory: Ashoka Group HR</span>
                  <span>Candidate Acceptance: Manual Email Confirmation</span>
                </div>
              </div>
            ) : (
              <div className="note-card">
                <p className="note-card__text">
                  Offer file <strong>{previewOffer.offerFileName || 'Offer_Letter.pdf'}</strong>{' '}
                  was uploaded externally and recorded in the ATS offer registry.
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Offer History Modal */}
      <Modal
        open={Boolean(historyOffer)}
        onClose={() => setHistoryOffer(null)}
        title={historyOffer ? `Offer History — ${historyOffer.offerCode}` : ''}
        subtitle={historyOffer?.candidate?.fullName || ''}
        size="md"
        footer={
          <Button variant="primary" onClick={() => setHistoryOffer(null)}>
            Close
          </Button>
        }
      >
        {historyOffer && (
          <div className="status-timeline">
            {(historyOffer.history || []).map((entry, idx) => (
              <div key={idx} className="status-step">
                <span className="status-step__dot" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{entry.status}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{entry.note}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDateTime(entry.date)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
